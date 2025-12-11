package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskDTO {
    private Long id;
    private Long userId;
    private Long applicationId;
    private String title;
    private String description;
    private String taskType;
    private String priority;
    private LocalDate dueDate;
    private Boolean isCompleted;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Computed fields for UI
    private String jobTitle;
    private String companyName;
    private Boolean isOverdue;
    private Integer daysUntilDue;
}
