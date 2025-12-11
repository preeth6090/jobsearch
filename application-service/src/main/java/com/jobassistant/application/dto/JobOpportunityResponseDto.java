package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobOpportunityResponseDto {
    
    private Long id;
    private Long userId;
    private Long companyId;
    private String companyName;
    private String title;
    private String description;
    private String location;
    private String jobType;
    private BigDecimal ctcMin;
    private BigDecimal ctcMax;
    private String[] skillsRequired;
    private String experienceRequired;
    private String jdUrl;
    private Integer matchScore;
    private String source;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long applicationCount; // Number of applications for this job
}
