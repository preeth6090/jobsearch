package com.jobassistant.email.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Email Account DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailAccountDto {
    
    private Long id;
    private String provider;
    private String emailAddress;
    private Boolean isActive;
    private String lastSyncAt;
    private String createdAt;
    private Boolean tokenExpired;
}
