package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityItemDto {
    private String id;
    private String type; // 'application' | 'task' | 'interview'
    private String title;
    private String description;
    private LocalDateTime timestamp;
}
