package com.jobassistant.email.service;

import com.google.api.client.auth.oauth2.AuthorizationCodeFlow;
import com.google.api.client.auth.oauth2.BearerToken;
import com.google.api.client.auth.oauth2.ClientParametersAuthentication;
import com.google.api.client.auth.oauth2.Credential;
import com.google.api.client.auth.oauth2.TokenResponse;
import com.google.api.client.googleapis.auth.oauth2.GoogleAuthorizationCodeFlow;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.GenericUrl;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.jobassistant.common.exception.BusinessException;
import com.jobassistant.common.exception.ValidationException;
import com.jobassistant.email.dto.EmailAccountDto;
import com.jobassistant.email.dto.OAuthUrlResponse;
import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.repository.EmailAccountRepository;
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
            
            // Generate state token for CSRF protection
            String state = UUID.randomUUID().toString();
            
            String authUrl = flow.newAuthorizationUrl()
                    .setRedirectUri(redirectUri)
                    .setState(state)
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
    public EmailAccountDto handleOAuthCallback(Long userId, String code, String state) {
        log.info("Handling OAuth callback for user: {}", userId);
        
        try {
            // Exchange authorization code for tokens
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    getHttpTransport(),
                    JSON_FACTORY,
                    clientId,
                    clientSecret,
                    scopes
            ).build();
            
            TokenResponse tokenResponse = flow.newTokenRequest(code)
                    .setRedirectUri(redirectUri)
                    .execute();
            
            String accessToken = tokenResponse.getAccessToken();
            String refreshToken = tokenResponse.getRefreshToken();
            Long expiresInSeconds = tokenResponse.getExpiresInSeconds();
            
            // Get user email from Google
            String userEmail = getUserEmailFromToken(accessToken);
            
            // Check if account already exists
            EmailAccount existingAccount = emailAccountRepository
                    .findByUserIdAndEmailAddress(userId, userEmail)
                    .orElse(null);
            
            if (existingAccount != null) {
                // Update existing account
                existingAccount.setAccessToken(encryptionUtil.encrypt(accessToken));
                existingAccount.setRefreshToken(encryptionUtil.encrypt(refreshToken));
                existingAccount.setTokenExpiry(LocalDateTime.now().plusSeconds(expiresInSeconds));
                existingAccount.setIsActive(true);
                
                emailAccountRepository.save(existingAccount);
                log.info("Updated existing email account: {}", userEmail);
                
                return mapToDto(existingAccount);
            } else {
                // Create new account
                EmailAccount newAccount = EmailAccount.builder()
                        .userId(userId)
                        .provider("gmail")
                        .emailAddress(userEmail)
                        .accessToken(encryptionUtil.encrypt(accessToken))
                        .refreshToken(encryptionUtil.encrypt(refreshToken))
                        .tokenExpiry(LocalDateTime.now().plusSeconds(expiresInSeconds))
                        .isActive(true)
                        .build();
                
                emailAccountRepository.save(newAccount);
                log.info("Created new email account: {}", userEmail);
                
                return mapToDto(newAccount);
            }
            
        } catch (Exception e) {
            log.error("Error handling OAuth callback", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to complete OAuth authorization");
        }
    }
    
    /**
     * Get user email from access token
     */
    private String getUserEmailFromToken(String accessToken) {
        // In a real implementation, call Google's userinfo endpoint
        // For now, we'll extract from token or use a placeholder
        // This should be replaced with actual Google API call
        return "user@gmail.com"; // TODO: Implement actual email extraction
    }
    
    /**
     * Refresh access token
     */
    @Transactional
    public void refreshAccessToken(EmailAccount account) {
        log.info("Refreshing access token for account: {}", account.getEmailAddress());
        
        try {
            String decryptedRefreshToken = encryptionUtil.decrypt(account.getRefreshToken());
            
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    getHttpTransport(),
                    JSON_FACTORY,
                    clientId,
                    clientSecret,
                    scopes
            ).build();
            
            TokenResponse tokenResponse = flow.newTokenRequest(decryptedRefreshToken)
                    .setGrantType("refresh_token")
                    .execute();
            
            String newAccessToken = tokenResponse.getAccessToken();
            Long expiresInSeconds = tokenResponse.getExpiresInSeconds();
            
            // Update account with new token
            account.setAccessToken(encryptionUtil.encrypt(newAccessToken));
            account.setTokenExpiry(LocalDateTime.now().plusSeconds(expiresInSeconds));
            
            emailAccountRepository.save(account);
            log.info("Access token refreshed successfully");
            
        } catch (Exception e) {
            log.error("Error refreshing access token", e);
            throw new BusinessException("OAUTH_ERROR", "Failed to refresh access token");
        }
    }
    
    /**
     * Get valid access token (refresh if expired)
     */
    public String getValidAccessToken(EmailAccount account) {
        // Check if token is expired or about to expire (within 5 minutes)
        if (account.getTokenExpiry() == null || 
            account.getTokenExpiry().isBefore(LocalDateTime.now().plusMinutes(5))) {
            refreshAccessToken(account);
            // Reload account to get updated token
            account = emailAccountRepository.findById(account.getId())
                    .orElseThrow(() -> new BusinessException("ACCOUNT_NOT_FOUND", "Email account not found"));
        }
        
        return encryptionUtil.decrypt(account.getAccessToken());
    }
    
    /**
     * Map entity to DTO
     */
    private EmailAccountDto mapToDto(EmailAccount account) {
        boolean tokenExpired = account.getTokenExpiry() != null && 
                               account.getTokenExpiry().isBefore(LocalDateTime.now());
        
        return EmailAccountDto.builder()
                .id(account.getId())
                .provider(account.getProvider())
                .emailAddress(account.getEmailAddress())
                .isActive(account.getIsActive())
                .lastSyncAt(account.getLastSyncAt() != null ? account.getLastSyncAt().toString() : null)
                .createdAt(account.getCreatedAt() != null ? account.getCreatedAt().toString() : null)
                .tokenExpired(tokenExpired)
                .build();
    }
}
