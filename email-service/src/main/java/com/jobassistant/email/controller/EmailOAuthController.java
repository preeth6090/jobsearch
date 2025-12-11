package com.jobassistant.email.controller;

import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.util.SecurityUtil;
import com.jobassistant.email.dto.GmailConnectionStatusDto;
import com.jobassistant.email.dto.OAuthCallbackRequest;
import com.jobassistant.email.dto.OAuthUrlResponse;
import com.jobassistant.email.service.GmailOAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * OAuth Controller for Email Service
 * Handles OAuth2 authorization flow for Gmail
 */
@RestController
@RequestMapping("/api/v1/email/oauth2")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Gmail OAuth", description = "Gmail OAuth authentication endpoints")
public class EmailOAuthController {

    private final GmailOAuthService gmailOAuthService;

    /**
     * Initiate Gmail OAuth flow
     */
    @GetMapping("/authorize")
    @Operation(summary = "Start Gmail OAuth", description = "Initiate Gmail OAuth authorization flow - returns URL to redirect user to Google")
    public ResponseEntity<ApiResponse<OAuthUrlResponse>> authorizeGmail() {
        log.info("GET /api/v1/email/oauth2/authorize - Initiate OAuth");
        
        Long userId = SecurityUtil.getCurrentUserId();
        OAuthUrlResponse response = gmailOAuthService.generateAuthorizationUrl(userId);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Redirect user to authUrl to grant Gmail access"));
    }
    
    /**
     * Handle OAuth callback from Google (GET request with query params)
     */
    @GetMapping("/callback")
    @Operation(summary = "OAuth Callback", description = "Handle OAuth callback from Google after user grants access")
    public ResponseEntity<?> handleCallback(
            @RequestParam("code") String code,
            @RequestParam("state") String state,
            @RequestParam(required = false) String error) {
        log.info("GET /api/v1/email/oauth2/callback - Handle OAuth callback with state: {}", state);
        
        // If error from Google OAuth
        if (error != null) {
            log.error("OAuth error: {}", error);
            return ResponseEntity
                .status(302)
                .header("Location", "http://localhost:3000/app/emails?error=oauth_failed")
                .build();
        }
        
        try {
            // Extract userId from state (state format: "userId_randomString")
            Long userId = extractUserIdFromState(state);
            
            GmailConnectionStatusDto status = gmailOAuthService.handleOAuthCallback(
                    userId, 
                    code, 
                    state
            );
            
            log.info("Gmail connected successfully for user: {}", userId);
            
            // Redirect to frontend emails page with success
            return ResponseEntity
                .status(302)
                .header("Location", "http://localhost:3000/app/emails?connected=true")
                .build();
                
        } catch (Exception e) {
            log.error("Failed to handle OAuth callback", e);
            return ResponseEntity
                .status(302)
                .header("Location", "http://localhost:3000/app/emails?error=connection_failed")
                .build();
        }
    }
    
    /**
     * Extract user ID from OAuth state parameter
     */
    private Long extractUserIdFromState(String state) {
        try {
            // State format: "userId_randomUUID"
            String[] parts = state.split("_", 2);
            return Long.parseLong(parts[0]);
        } catch (Exception e) {
            log.error("Failed to extract userId from state: {}", state, e);
            throw new IllegalArgumentException("Invalid state parameter");
        }
    }
    
    /**
     * Get Gmail connection status
     */
    @GetMapping("/status")
    @Operation(summary = "Get Connection Status", description = "Get current Gmail connection status for the authenticated user")
    public ResponseEntity<ApiResponse<GmailConnectionStatusDto>> getConnectionStatus() {
        log.info("GET /api/v1/email/oauth2/status - Get connection status");
        
        Long userId = SecurityUtil.getCurrentUserId();
        GmailConnectionStatusDto status = gmailOAuthService.getConnectionStatus(userId);
        
        return ResponseEntity.ok(ApiResponse.success(status, "Connection status retrieved"));
    }
    
    /**
     * Disconnect Gmail account
     */
    @DeleteMapping("/disconnect")
    @Operation(summary = "Disconnect Gmail", description = "Revoke Gmail access and delete stored tokens")
    public ResponseEntity<ApiResponse<Void>> disconnectGmail() {
        log.info("DELETE /api/v1/email/oauth2/disconnect - Disconnect Gmail");
        
        Long userId = SecurityUtil.getCurrentUserId();
        gmailOAuthService.revokeAccess(userId);
        
        return ResponseEntity.ok(ApiResponse.success(null, "Gmail disconnected successfully"));
    }
}
