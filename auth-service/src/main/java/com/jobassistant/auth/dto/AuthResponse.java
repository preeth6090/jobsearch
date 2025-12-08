package com.jobassistant.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Authentication response DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    
    private String accessToken;
    private String refreshToken;
   // private String tokenType;
    private Long expiresIn;
    private UserDto user;
    
    @Builder.Default
    private String tokenType = "Bearer";
}
