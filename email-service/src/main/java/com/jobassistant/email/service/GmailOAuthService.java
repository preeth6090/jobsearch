package com.jobassistant.email.service;

import com.google.api.client.auth.oauth2.TokenResponse;
import com.google.api.client.googleapis.auth.oauth2.GoogleAuthorizationCodeFlow;
import com.google.api.client.googleapis.auth.oauth2.GoogleRefreshTokenRequest;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.oauth2.Oauth2;
import com.google.api.services.oauth2.model.Userinfo;
import com.jobassistant.common.exception.BusinessException;
import com.jobassistant.email.dto.GmailConnectionStatusDto;
import com.jobassistant.email.dto.OAuthUrlResponse;
import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.entity.GmailToken;
import com.jobassistant.email.repository.EmailAccountRepository;
import com.jobassistant.email.repository.GmailTokenRepository;
import com.jobassistant.email.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

/**
 * Gmail OAuth Service
 * Handles OAuth2 authorization flow for Gmail integration
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GmailOAuthService {
    
    private final GmailTokenRepository gmailTokenRepository;
    private final EmailAccountRepository emailAccountRepository;
    private final EncryptionUtil encryptionUtil;
    
    @Value("${google.oauth.client-id}")
    private String clientId;
    
    @Value("${google.oauth.client-secret}")
    private String clientSecret;
    
    @Value("${google.oauth.redirect-uri}")
    private String redirectUri;
    
    @Value("${google.oauth.scopes:https://www.googleapis.com/auth/gmail.readonly,https://www.googleapis.com/auth/gmail.modify}")
    private List<String> scopes;
    
    private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private HttpTransport httpTransport;
    
    /**
     * Initialize HTTP transport
     */
    private HttpTransport getHttpTransport() {
        if (httpTransport == null) {
            try {
                httpTransport = GoogleNetHttpTransport.newTrustedTransport();
            } catch (Exception e) {
                throw new RuntimeException("Failed to create HTTP transport", e);
            }
        }
        return httpTransport;
    }
    
    /**
     * Generate OAuth authorization URL
     */
    public OAuthUrlResponse generateAuthorizationUrl(Long userId) {
        log.info("Generating OAuth authorization URL for user: {}", userId);
        
        try {
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    getHttpTransport(),
                    JSON_FACTORY,
                    clientId,
                    clientSecret,
                    scopes
            )
            .setAccessType("offline") // Get refresh token
            .build();
            
            // Generate state token for CSRF protection with userId embedded
            // Format: userId_randomUUID (e.g., "12_057fba6e-0d0f-4e07-8633-4aeba0add72e")
            String state = userId + "_" + UUID.randomUUID().toString();
            
            String authUrl = flow.newAuthorizationUrl()
                    .setRedirectUri(redirectUri)
                    .setState(state)
                    .set("prompt", "consent") // Force consent to get refresh token
                    .build();
            
            log.info("Authorization URL generated successfully");
            
            return OAuthUrlResponse.builder()
                    .authUrl(authUrl)
                    .state(state)
                    .build();
            
        } catch (Exception e) {
            log.error("Error generating authorization URL", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to generate authorization URL");
        }
    }
    
    /**
     * Handle OAuth callback and store tokens
     */
    @Transactional
    public GmailConnectionStatusDto handleOAuthCallback(Long userId, String code, String state) {
        log.info("Handling OAuth callback for user: {}", userId);
        
        try {
            // Exchange authorization code for tokens
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    getHttpTransport(),
                    JSON_FACTORY,
                    clientId,
                    clientSecret,
                    scopes
            ).setAccessType("offline")
             .setApprovalPrompt("force")
             .build();
            
            TokenResponse tokenResponse = flow.newTokenRequest(code)
                    .setRedirectUri(redirectUri)
                    .execute();
            
            String accessToken = tokenResponse.getAccessToken();
            String refreshToken = tokenResponse.getRefreshToken();
            Long expiresInSeconds = tokenResponse.getExpiresInSeconds();
            String scope = tokenResponse.getScope();
            
            // Get user email from Google
            String userEmail = getUserEmailFromToken(accessToken);
            
            LocalDateTime expiresAt = LocalDateTime.now().plusSeconds(expiresInSeconds != null ? expiresInSeconds : 3600);
            
            // Check if token already exists for this user
            GmailToken existingToken = gmailTokenRepository
                    .findByUserId(userId)
                    .orElse(null);
            
            if (existingToken != null) {
                // Update existing token
                existingToken.setEmailAddress(userEmail);
                existingToken.setAccessToken(encryptionUtil.encrypt(accessToken));
                if (refreshToken != null) {
                    existingToken.setRefreshToken(encryptionUtil.encrypt(refreshToken));
                }
                existingToken.setTokenType("Bearer");
                existingToken.setExpiresAt(expiresAt);
                existingToken.setScope(scope);
                existingToken.setIsActive(true);
                existingToken.setConnectedAt(LocalDateTime.now());
                
                gmailTokenRepository.save(existingToken);
                log.info("Updated existing Gmail token for user: {}", userId);
                
                // Also update or create EmailAccount entry
                createOrUpdateEmailAccount(userId, userEmail, accessToken, refreshToken, expiresAt);
                
                return mapToConnectionStatus(existingToken);
            } else {
                // Create new token
                GmailToken newToken = GmailToken.builder()
                        .userId(userId)
                        .emailAddress(userEmail)
                        .accessToken(encryptionUtil.encrypt(accessToken))
                        .refreshToken(encryptionUtil.encrypt(refreshToken != null ? refreshToken : ""))
                        .tokenType("Bearer")
                        .expiresAt(expiresAt)
                        .scope(scope)
                        .connectedAt(LocalDateTime.now())
                        .isActive(true)
                        .build();
                
                gmailTokenRepository.save(newToken);
                log.info("Created new Gmail token for user: {}", userId);
                
                // Also create EmailAccount entry
                createOrUpdateEmailAccount(userId, userEmail, accessToken, refreshToken, expiresAt);
                
                return mapToConnectionStatus(newToken);
            }
            
        } catch (Exception e) {
            log.error("Error handling OAuth callback", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to complete OAuth authorization: " + e.getMessage());
        }
    }
    
    /**
     * Get user email from access token
     */
    private String getUserEmailFromToken(String accessToken) {
        try {
            // Use Google's userinfo endpoint directly with Java HTTP Client
            java.net.http.HttpClient client = java.net.http.HttpClient.newHttpClient();
            java.net.http.HttpRequest request = java.net.http.HttpRequest.newBuilder()
                    .uri(java.net.URI.create("https://www.googleapis.com/oauth2/v2/userinfo"))
                    .header("Authorization", "Bearer " + accessToken)
                    .GET()
                    .build();
            
            java.net.http.HttpResponse<String> response = client.send(request, 
                    java.net.http.HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() != 200) {
                log.error("Failed to get user info, status: {}, body: {}", 
                        response.statusCode(), response.body());
                throw new BusinessException("OAUTH_ERROR", "Failed to get user email from token");
            }
            
            // Parse email from JSON response
            String responseBody = response.body();
            com.google.gson.JsonObject jsonObject = com.google.gson.JsonParser.parseString(responseBody)
                    .getAsJsonObject();
            
            return jsonObject.get("email").getAsString();
        } catch (Exception e) {
            log.error("Error getting user email from token", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to get user email from token");
        }
    }
    
    /**
     * Refresh access token
     */
    @Transactional
    public void refreshAccessToken(GmailToken token) {
        log.info("Refreshing access token for user: {}", token.getUserId());
        
        try {
            String decryptedRefreshToken = encryptionUtil.decrypt(token.getRefreshToken());
            
            if (decryptedRefreshToken == null || decryptedRefreshToken.trim().isEmpty()) {
                throw new IllegalStateException("Refresh token is null or empty after decryption");
            }
            
            log.debug("Refresh token length: {}", decryptedRefreshToken.length());
            
            // Use RefreshTokenRequest instead of newTokenRequest
            GoogleRefreshTokenRequest refreshRequest = new GoogleRefreshTokenRequest(
                    getHttpTransport(),
                    JSON_FACTORY,
                    decryptedRefreshToken,
                    clientId,
                    clientSecret
            );
            
            TokenResponse tokenResponse = refreshRequest.execute();
            
            String newAccessToken = tokenResponse.getAccessToken();
            Long expiresInSeconds = tokenResponse.getExpiresInSeconds();
            
            // Update token with new access token
            token.setAccessToken(encryptionUtil.encrypt(newAccessToken));
            token.setExpiresAt(LocalDateTime.now().plusSeconds(expiresInSeconds != null ? expiresInSeconds : 3600));
            
            gmailTokenRepository.save(token);
            log.info("Access token refreshed successfully. New expiry: {}", token.getExpiresAt());
            
        } catch (Exception e) {
            log.error("Error refreshing access token", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to refresh access token: " + e.getMessage());
        }
    }
    
    /**
     * Get valid access token (refresh if expired)
     */
    public String getValidAccessToken(Long userId) {
        GmailToken token = gmailTokenRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException("TOKEN_NOT_FOUND", "Gmail token not found for user"));
        
        // Check if token is expired or about to expire (within 5 minutes)
        if (token.getExpiresAt() == null || 
            token.getExpiresAt().isBefore(LocalDateTime.now().plusMinutes(5))) {
            refreshAccessToken(token);
            // Reload token to get updated access token
            token = gmailTokenRepository.findById(token.getId())
                    .orElseThrow(() -> new BusinessException("TOKEN_NOT_FOUND", "Gmail token not found"));
        }
        
        return encryptionUtil.decrypt(token.getAccessToken());
    }
    
    /**
     * Get connection status
     */
    public GmailConnectionStatusDto getConnectionStatus(Long userId) {
        log.info("Getting Gmail connection status for user: {}", userId);
        
        GmailToken token = gmailTokenRepository.findByUserId(userId).orElse(null);
        
        if (token == null) {
            return GmailConnectionStatusDto.builder()
                    .connected(false)
                    .tokenExpired(false)
                    .build();
        }
        
        return mapToConnectionStatus(token);
    }
    
    /**
     * Revoke Gmail access
     */
    @Transactional
    public void revokeAccess(Long userId) {
        log.info("Revoking Gmail access for user: {}", userId);
        
        GmailToken token = gmailTokenRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException("TOKEN_NOT_FOUND", "Gmail token not found for user"));
        
        try {
            // Optionally revoke token with Google (best practice)
            String accessToken = encryptionUtil.decrypt(token.getAccessToken());
            // Call Google's revoke endpoint if needed
            
            // Delete token from database
            gmailTokenRepository.delete(token);
            log.info("Gmail access revoked successfully for user: {}", userId);
            
        } catch (Exception e) {
            log.error("Error revoking Gmail access", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to revoke Gmail access: " + e.getMessage());
        }
    }
    
    /**
     * Update last sync time
     */
    @Transactional
    public void updateLastSyncTime(Long userId) {
        GmailToken token = gmailTokenRepository.findByUserId(userId)
                .orElseThrow(() -> new BusinessException("TOKEN_NOT_FOUND", "Gmail token not found for user"));
        
        token.setLastSyncAt(LocalDateTime.now());
        gmailTokenRepository.save(token);
    }
    
    /**
     * Create or update EmailAccount entry (for frontend compatibility)
     */
    private void createOrUpdateEmailAccount(Long userId, String emailAddress, String accessToken, String refreshToken, LocalDateTime expiresAt) {
        try {
            EmailAccount existingAccount = emailAccountRepository
                    .findByUserIdAndProvider(userId, "GMAIL")
                    .stream()
                    .findFirst()
                    .orElse(null);
            
            if (existingAccount != null) {
                // Update existing account
                existingAccount.setEmailAddress(emailAddress);
                existingAccount.setAccessToken(encryptionUtil.encrypt(accessToken));
                if (refreshToken != null) {
                    existingAccount.setRefreshToken(encryptionUtil.encrypt(refreshToken));
                }
                existingAccount.setTokenExpiry(expiresAt);
                existingAccount.setIsActive(true);
                existingAccount.setLastSyncAt(LocalDateTime.now());
                
                emailAccountRepository.save(existingAccount);
                log.info("Updated EmailAccount for user: {}", userId);
            } else {
                // Create new account
                EmailAccount newAccount = EmailAccount.builder()
                        .userId(userId)
                        .provider("GMAIL")
                        .emailAddress(emailAddress)
                        .accessToken(encryptionUtil.encrypt(accessToken))
                        .refreshToken(encryptionUtil.encrypt(refreshToken != null ? refreshToken : ""))
                        .tokenExpiry(expiresAt)
                        .isActive(true)
                        .lastSyncAt(LocalDateTime.now())
                        .build();
                
                emailAccountRepository.save(newAccount);
                log.info("Created EmailAccount for user: {}", userId);
            }
        } catch (Exception e) {
            log.error("Failed to create/update EmailAccount", e);
            // Don't throw - this is supplementary
        }
    }
    
    /**
     * Map entity to connection status DTO
     */
    private GmailConnectionStatusDto mapToConnectionStatus(GmailToken token) {
        boolean tokenExpired = token.getExpiresAt() != null && 
                               token.getExpiresAt().isBefore(LocalDateTime.now());
        
        return GmailConnectionStatusDto.builder()
                .connected(token.getIsActive())
                .emailAddress(token.getEmailAddress())
                .connectedAt(token.getConnectedAt() != null ? token.getConnectedAt().toString() : null)
                .lastSyncAt(token.getLastSyncAt() != null ? token.getLastSyncAt().toString() : null)
                .expiresAt(token.getExpiresAt() != null ? token.getExpiresAt().toString() : null)
                .tokenExpired(tokenExpired)
                .scope(token.getScope())
                .build();
    }
}
