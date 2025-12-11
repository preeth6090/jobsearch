package com.jobassistant.email.controller;

import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.util.SecurityUtil;
import com.jobassistant.email.dto.EmailAccountDto;
import com.jobassistant.email.dto.GmailConnectionStatusDto;
import com.jobassistant.email.dto.OAuthCallbackRequest;
import com.jobassistant.email.dto.OAuthUrlResponse;
import com.jobassistant.email.service.EmailAccountService;
import com.jobassistant.email.service.GmailOAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Email Account Controller
 * Manages email account connections and OAuth flow
 */
@RestController
@RequestMapping("/api/v1/email/accounts")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Email Accounts", description = "Email account management and OAuth endpoints")
public class EmailAccountController {
    
    private final GmailOAuthService gmailOAuthService;
    private final EmailAccountService emailAccountService;
    
    /**
     * Get all email accounts for current user
     */
    @GetMapping
    @Operation(summary = "List email accounts", description = "Get all connected email accounts")
    public ResponseEntity<ApiResponse<List<EmailAccountDto>>> getEmailAccounts() {
        log.info("GET /api/v1/email/accounts - List email accounts");
        
        Long userId = SecurityUtil.getCurrentUserId();
        List<EmailAccountDto> accounts = emailAccountService.getEmailAccounts(userId);
        
        return ResponseEntity.ok(ApiResponse.success(accounts));
    }
    
    /**
     * Get email account by ID
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get email account", description = "Get email account details by ID")
    public ResponseEntity<ApiResponse<EmailAccountDto>> getEmailAccount(@PathVariable Long id) {
        log.info("GET /api/v1/email/accounts/{} - Get email account", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        EmailAccountDto account = emailAccountService.getEmailAccount(userId, id);
        
        return ResponseEntity.ok(ApiResponse.success(account));
    }
    
    /**
     * Initiate Gmail OAuth flow
     */
    @PostMapping("/connect/gmail")
    @Operation(summary = "Connect Gmail", description = "Initiate Gmail OAuth authorization flow")
    public ResponseEntity<ApiResponse<OAuthUrlResponse>> connectGmail() {
        log.info("POST /api/v1/email/accounts/connect/gmail - Initiate OAuth");
        
        Long userId = SecurityUtil.getCurrentUserId();
        OAuthUrlResponse response = gmailOAuthService.generateAuthorizationUrl(userId);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Redirect user to authUrl"));
    }
    
    /**
     * Handle OAuth callback
     */
    @PostMapping("/oauth2/callback")
    @Operation(summary = "OAuth callback", description = "Handle OAuth authorization callback")
    public ResponseEntity<ApiResponse<GmailConnectionStatusDto>> handleOAuthCallback(
            @Valid @RequestBody OAuthCallbackRequest request) {
        log.info("POST /api/v1/email/accounts/oauth2/callback - Handle OAuth callback");
        
        Long userId = SecurityUtil.getCurrentUserId();
        GmailConnectionStatusDto status = gmailOAuthService.handleOAuthCallback(
                userId, request.getCode(), request.getState());
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(status, "Email account connected successfully"));
    }
    
    /**
     * Disconnect email account
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "Disconnect account", description = "Disconnect and remove email account")
    public ResponseEntity<ApiResponse<Void>> disconnectAccount(@PathVariable Long id) {
        log.info("DELETE /api/v1/email/accounts/{} - Disconnect account", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        emailAccountService.disconnectAccount(userId, id);
        
        return ResponseEntity.ok(ApiResponse.success(null, "Email account disconnected"));
    }
    
    /**
     * Trigger manual sync for an account
     */
    @PostMapping("/{id}/sync")
    @Operation(summary = "Sync emails", description = "Trigger manual email synchronization")
    public ResponseEntity<ApiResponse<String>> syncEmails(@PathVariable Long id) {
        log.info("POST /api/v1/email/accounts/{}/sync - Trigger sync", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        String syncId = emailAccountService.triggerSync(userId, id);
        
        return ResponseEntity.ok(ApiResponse.success(syncId, "Email sync started"));
    }
}
