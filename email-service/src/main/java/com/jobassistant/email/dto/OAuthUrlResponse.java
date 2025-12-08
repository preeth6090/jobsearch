package com.jobassistant.email.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * OAuth Authorization URL Response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OAuthUrlResponse {
    
    private String authUrl;
    private String state; // CSRF protection token
}
