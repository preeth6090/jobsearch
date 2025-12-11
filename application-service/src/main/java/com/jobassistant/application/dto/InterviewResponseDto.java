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
public class InterviewResponseDto {
    
    private Long id;
    private Long userId;
    private Long applicationId;
    private String jobTitle;
    private String companyName;
    private String interviewType;
    private LocalDateTime scheduledAt;
    private Integer durationMinutes;
    private String mode;
    private String meetingLink;
    private String interviewerName;
    private String interviewerEmail;
    private String status;
    private String feedback;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
