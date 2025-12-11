package com.jobassistant.application.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobOpportunityRequestDto {
    
    private Long companyId;
    
    @NotBlank(message = "Job title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;
    
    private String description;
    
    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;
    
    @Size(max = 50, message = "Job type must not exceed 50 characters")
    private String jobType;
    
    @DecimalMin(value = "0.0", message = "Minimum CTC must be positive")
    private BigDecimal ctcMin;
    
    @DecimalMin(value = "0.0", message = "Maximum CTC must be positive")
    private BigDecimal ctcMax;
    
    private String[] skillsRequired;
    
    @Size(max = 50, message = "Experience required must not exceed 50 characters")
    private String experienceRequired;
    
    @Size(max = 500, message = "JD URL must not exceed 500 characters")
    private String jdUrl;
    
    @Min(value = 0, message = "Match score must be between 0 and 100")
    @Max(value = 100, message = "Match score must be between 0 and 100")
    private Integer matchScore;
    
    @Size(max = 100, message = "Source must not exceed 100 characters")
    private String source;
}
