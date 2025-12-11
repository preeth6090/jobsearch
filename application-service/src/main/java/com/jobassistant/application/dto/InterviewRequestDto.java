package com.jobassistant.application.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewRequestDto {
    
    @NotNull(message = "Application ID is required")
    private Long applicationId;
    
    @NotBlank(message = "Interview type is required")
    @Pattern(regexp = "screening|technical|managerial|hr|other", 
             message = "Interview type must be one of: screening, technical, managerial, hr, other")
    private String interviewType;
    
    @NotNull(message = "Scheduled time is required")
    private LocalDateTime scheduledAt;
    
    @Min(value = 1, message = "Duration must be at least 1 minute")
    private Integer durationMinutes;
    
    @Pattern(regexp = "phone|video|in-person", 
             message = "Mode must be one of: phone, video, in-person")
    private String mode;
    
    @Size(max = 500, message = "Meeting link must not exceed 500 characters")
    private String meetingLink;
    
    @Size(max = 255, message = "Interviewer name must not exceed 255 characters")
    private String interviewerName;
    
    @Size(max = 255, message = "Interviewer email must not exceed 255 characters")
    private String interviewerEmail;
    
    @Pattern(regexp = "scheduled|completed|cancelled", 
             message = "Status must be one of: scheduled, completed, cancelled")
    private String status;
    
    private String feedback;
}
