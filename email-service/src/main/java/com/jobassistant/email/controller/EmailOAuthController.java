package com.jobassistant.email.controller;

import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.util.SecurityUtil;
import com.jobassistant.email.dto.OAuthUrlResponse;
import com.jobassistant.email.service.GmailOAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * OAuth Controller for Email Service
 * Handles OAuth2 authorization flow
 */
@RestController
@RequestMapping("/api/v1/email")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Email OAuth", description = "Email service OAuth authentication endpoints")
public class EmailOAuthController {

    private final GmailOAuthService gmailOAuthService;

    /**
     * Initiate Gmail OAuth flow
     */
    @GetMapping("/oauth2/authorize")
    @Operation(summary = "Connect Gmail", description = "Initiate Gmail OAuth authorization flow")
    public ResponseEntity<ApiResponse<OAuthUrlResponse>> authorizeGmail() {
        log.info("GET /api/v1/email/oauth2/authorize - Initiate OAuth");
        
        Long userId = SecurityUtil.getCurrentUserId();
        OAuthUrlResponse response = gmailOAuthService.generateAuthorizationUrl(userId);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Redirect user to authUrl"));
    }
}
