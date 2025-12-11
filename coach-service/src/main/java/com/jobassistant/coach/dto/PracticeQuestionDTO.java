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
public class PracticeQuestionDTO {
    private Long id;
    private Long sessionId;
    private String questionText;
    private String difficulty;
    private String userAnswer;
    private String evaluation;
    private String suggestedAnswer;
    private Double score;
    private List<String> strengths;
    private List<String> weaknesses;
    private LocalDateTime askedAt;
    private LocalDateTime answeredAt;
}
