package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationResponseDto {
    
    private Long id;
    private Long userId;
    private Long jobOpportunityId;
    private String jobTitle;
    private Long companyId;
    private String companyName;
    private String status;
    private LocalDate appliedDate;
    private String recruiterName;
    private String recruiterEmail;
    private String recruiterPhone;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long interactionCount; // Number of interactions
    private Long interviewCount; // Number of interviews
}
