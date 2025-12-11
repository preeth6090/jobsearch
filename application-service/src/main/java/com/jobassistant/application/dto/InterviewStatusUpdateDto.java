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
public class InterviewStatusUpdateDto {
    
    @NotBlank(message = "Status is required")
    @Pattern(regexp = "scheduled|completed|cancelled", 
             message = "Status must be one of: scheduled, completed, cancelled")
    private String status;
    
    private String feedback;
}
