package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PracticeSessionDTO {
    private Long id;
    private String sessionName;
    private String topic;
    private String difficulty;
    private Integer totalQuestions;
    private Integer answeredQuestions;
    private Double averageScore;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
}
