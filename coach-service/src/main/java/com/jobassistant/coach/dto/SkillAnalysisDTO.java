package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SkillAnalysisDTO {
    private Double overallScore;
    private Integer totalSessions;
    private Integer completedSessions;
    private Integer totalQuestionsAnswered;
    private List<String> topStrengths;
    private List<String> topWeaknesses;
    private List<String> recommendations;
    private Map<String, Double> topicPerformance; // topic -> average score
    private Map<String, Integer> difficultyDistribution; // difficulty -> count
    private List<SessionPerformance> recentSessions;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionPerformance {
        private Long sessionId;
        private String sessionName;
        private String topic;
        private Double averageScore;
        private Integer questionsAnswered;
        private java.time.LocalDateTime completedAt;
    }
}
