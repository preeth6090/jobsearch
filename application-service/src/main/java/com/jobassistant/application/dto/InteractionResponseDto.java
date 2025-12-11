package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InteractionResponseDto {
    
    private Long id;
    private Long userId;
    private Long applicationId;
    private String jobTitle;
    private String companyName;
    private String interactionType;
    private String direction;
    private String subject;
    private String content;
    private String emailMessageId;
    private LocalDateTime occurredAt;
    private LocalDateTime createdAt;
}
