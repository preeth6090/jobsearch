package com.jobassistant.email.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Email Sync Status DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SyncStatusDto {
    
    private String syncId;
    private String status; // in_progress, completed, failed
    private Integer emailsProcessed;
    private Integer emailsClassified;
    private Integer jobRelatedEmails;
    private String message;
}
