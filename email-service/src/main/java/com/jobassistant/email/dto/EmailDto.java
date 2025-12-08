package com.jobassistant.email.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Email DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailDto {
    
    private Long id;
    private String messageId;
    private String fromAddress;
    private String fromName;
    private String subject;
    private String body;
    private String receivedAt;
    private Boolean isJobRelated;
    private String category;
    private Double classificationConfidence;
    private Map<String, Object> extractedData;
    private Boolean isProcessed;
    private String createdAt;
}
