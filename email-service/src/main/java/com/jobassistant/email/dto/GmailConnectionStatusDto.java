package com.jobassistant.email.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Gmail Connection Status Response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GmailConnectionStatusDto {
    
    private boolean connected;
    private String emailAddress;
    private String connectedAt;
    private String lastSyncAt;
    private String expiresAt;
    private boolean tokenExpired;
    private String scope;
}
