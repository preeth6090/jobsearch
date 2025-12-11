package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopicAnalysisDTO {
    private String topic;
    private Integer sessionCount;
    private Integer totalQuestions;
    private Double averageScore;
    private List<String> commonStrengths;
    private List<String> commonWeaknesses;
    private String trend; // improving, declining, stable
}
