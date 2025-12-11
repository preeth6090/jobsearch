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
public class AnswerEvaluationDTO {
    private Long questionId;
    private Double score;
    private String evaluation;
    private String suggestedAnswer;
    private java.util.List<String> strengths;
    private java.util.List<String> weaknesses;
    private LocalDateTime answeredAt;
}
