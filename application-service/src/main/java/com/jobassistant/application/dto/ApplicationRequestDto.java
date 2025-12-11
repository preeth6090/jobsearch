package com.jobassistant.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationRequestDto {
    
    @NotNull(message = "Job opportunity ID is required")
    private Long jobOpportunityId;
    
    private Long companyId;
    
    @NotBlank(message = "Status is required")
    @Pattern(regexp = "saved|applied|screening|technical|managerial|hr|offer|rejected", 
             message = "Status must be one of: saved, applied, screening, technical, managerial, hr, offer, rejected")
    private String status;
    
    private LocalDate appliedDate;
    
    @Size(max = 255, message = "Recruiter name must not exceed 255 characters")
    private String recruiterName;
    
    @Size(max = 255, message = "Recruiter email must not exceed 255 characters")
    private String recruiterEmail;
    
    @Size(max = 50, message = "Recruiter phone must not exceed 50 characters")
    private String recruiterPhone;
    
    private String notes;
}
