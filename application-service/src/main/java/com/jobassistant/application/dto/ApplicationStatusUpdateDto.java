package com.jobassistant.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationStatusUpdateDto {
    
    @NotBlank(message = "Status is required")
    @Pattern(regexp = "saved|applied|screening|technical|managerial|hr|offer|rejected", 
             message = "Status must be one of: saved, applied, screening, technical, managerial, hr, offer, rejected")
    private String status;
    
    private String notes;
}
