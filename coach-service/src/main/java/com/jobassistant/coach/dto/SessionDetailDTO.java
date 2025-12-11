package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionDetailDTO {
    private Long id;
    private String sessionName;
    private String topic;
    private String difficulty;
    private Integer totalQuestions;
    private Integer answeredQuestions;
    private Double averageScore;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private List<PracticeQuestionDTO> questions;
}
