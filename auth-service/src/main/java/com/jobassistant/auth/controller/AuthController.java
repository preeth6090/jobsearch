package com.jobassistant.auth.controller;

import com.jobassistant.auth.dto.*;
import com.jobassistant.auth.service.AuthService;
import com.jobassistant.auth.service.TokenBlacklistService;
import com.jobassistant.auth.util.SecurityUtils;
import com.jobassistant.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication controller
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Authentication", description = "User authentication and registration endpoints")
public class AuthController {
    
    private final TokenBlacklistService tokenBlacklistService;
    private final com.jobassistant.common.util.JwtUtil jwtUtil;
    private final AuthService authService;
    
    /**
     * Register a new user
     */
    @PostMapping("/register")
    @Operation(summary = "Register new user", description = "Create a new user account")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        log.info("POST /api/v1/auth/register - Register new user");
        
        AuthResponse response = authService.register(request);
        
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "User registered successfully"));
    }
    
    /**
     * Login user
     */
    @PostMapping("/login")
    @Operation(summary = "Login user", description = "Authenticate user and return JWT tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        log.info("POST /api/v1/auth/login - User login");
        
        AuthResponse response = authService.login(request);
        
        return ResponseEntity.ok(ApiResponse.success(response, "Login successful"));
    }
    
    /**
     * Refresh access token
     */
    @PostMapping("/refresh")
    @Operation(summary = "Refresh token", description = "Get new access token using refresh token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        log.info("POST /api/v1/auth/refresh - Refresh access token");
        
        AuthResponse response = authService.refreshToken(request.getRefreshToken());
        
        return ResponseEntity.ok(ApiResponse.success(response, "Token refreshed successfully"));
    }
    
    /**
     * Get current user profile
     */
    @GetMapping("/profile")
    @Operation(summary = "Get user profile", description = "Get current authenticated user's profile")
    public ResponseEntity<ApiResponse<UserDto>> getProfile() {
        log.info("GET /api/v1/auth/profile - Get user profile");
        
        Long userId = SecurityUtils.getCurrentUserId();
        UserDto userDto = authService.getUserProfile(userId);
        
        return ResponseEntity.ok(ApiResponse.success(userDto, "User profile retrieved successfully"));
    }
    
    /**
     * Update user profile
     */
    @PutMapping("/profile")
    @Operation(summary = "Update user profile", description = "Update current user's profile information")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        log.info("PUT /api/v1/auth/profile - Update user profile");
        
        Long userId = SecurityUtils.getCurrentUserId();
        UserDto userDto = authService.updateUserProfile(userId, request);
        
        return ResponseEntity.ok(ApiResponse.success(userDto, "User profile updated successfully"));
    }

    /**
     * Logout user
     */
    @PostMapping("/logout")
    @Operation(summary = "Logout user", description = "Logout user and invalidate token")
    public ResponseEntity<ApiResponse<Void>> logout(jakarta.servlet.http.HttpServletRequest request) {
        log.info("POST /api/v1/auth/logout - User logout");
        
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                 // We just need the expiration date, no need to validate against a username here
                 java.util.Date expirationDate = jwtUtil.extractExpiration(token);
                 long expirationTime = expirationDate.getTime();
                 long currentTime = System.currentTimeMillis();
                 long ttl = expirationTime - currentTime;
                 
                 if (ttl > 0) {
                     tokenBlacklistService.blacklistToken(token, ttl);
                 }
            } catch (Exception e) {
                log.warn("Error blacklisting token during logout: {}", e.getMessage());
            }
        }
        
        return ResponseEntity.ok(ApiResponse.success(null, "Logout successful"));
    }
}
