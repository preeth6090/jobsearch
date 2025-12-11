package com.jobassistant.coach.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.coach.dto.ProgressReportDTO;
import com.jobassistant.coach.dto.SkillAnalysisDTO;
import com.jobassistant.coach.dto.TopicAnalysisDTO;
import com.jobassistant.coach.entity.PracticeQuestion;
import com.jobassistant.coach.entity.PracticeSession;
import com.jobassistant.coach.repository.PracticeQuestionRepository;
import com.jobassistant.coach.repository.PracticeSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SkillAnalysisService {

    private final PracticeSessionRepository sessionRepository;
    private final PracticeQuestionRepository questionRepository;
    private final AiServiceClient aiServiceClient;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public SkillAnalysisDTO getOverallSkillAnalysis(Long userId) {
        log.info("Getting overall skill analysis for user: {}", userId);

        // Get all completed sessions
        List<PracticeSession> sessions = sessionRepository.findByUserIdOrderByCompletedAtDesc(userId);
        List<PracticeSession> completedSessions = sessions.stream()
                .filter(s -> s.getCompletedAt() != null)
                .collect(Collectors.toList());

        if (completedSessions.isEmpty()) {
            return buildEmptyAnalysis();
        }

        // Get all questions from completed sessions
        List<PracticeQuestion> allQuestions = new ArrayList<>();
        for (PracticeSession session : completedSessions) {
            allQuestions.addAll(questionRepository.findBySessionIdOrderByAskedAtAsc(session.getId()));
        }

        // Calculate statistics
        Double overallScore = completedSessions.stream()
                .filter(s -> s.getAverageScore() != null)
                .mapToDouble(PracticeSession::getAverageScore)
                .average()
                .orElse(0.0);

        Integer totalQuestionsAnswered = allQuestions.stream()
                .filter(q -> q.getAnsweredAt() != null)
                .collect(Collectors.toList())
                .size();

        // Aggregate strengths and weaknesses
        Map<String, Integer> strengthCounts = new HashMap<>();
        Map<String, Integer> weaknessCounts = new HashMap<>();

        for (PracticeQuestion question : allQuestions) {
            if (question.getStrengths() != null) {
                List<String> strengths = parseJsonArray(question.getStrengths());
                for (String strength : strengths) {
                    strengthCounts.put(strength, strengthCounts.getOrDefault(strength, 0) + 1);
                }
            }
            if (question.getWeaknesses() != null) {
                List<String> weaknesses = parseJsonArray(question.getWeaknesses());
                for (String weakness : weaknesses) {
                    weaknessCounts.put(weakness, weaknessCounts.getOrDefault(weakness, 0) + 1);
                }
            }
        }

        List<String> topStrengths = strengthCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        List<String> topWeaknesses = weaknessCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Calculate topic performance
        Map<String, List<Double>> topicScores = new HashMap<>();
        for (PracticeSession session : completedSessions) {
            if (session.getAverageScore() != null) {
                topicScores.computeIfAbsent(session.getTopic(), k -> new ArrayList<>())
                        .add(session.getAverageScore());
            }
        }

        Map<String, Double> topicPerformance = topicScores.entrySet().stream()
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        e -> e.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0)
                ));

        // Calculate difficulty distribution
        Map<String, Integer> difficultyDistribution = completedSessions.stream()
                .collect(Collectors.groupingBy(
                        PracticeSession::getDifficulty,
                        Collectors.summingInt(s -> 1)
                ));

        // Get recent sessions
        List<SkillAnalysisDTO.SessionPerformance> recentSessions = completedSessions.stream()
                .limit(5)
                .map(s -> SkillAnalysisDTO.SessionPerformance.builder()
                        .sessionId(s.getId())
                        .sessionName(s.getSessionName())
                        .topic(s.getTopic())
                        .averageScore(s.getAverageScore())
                        .questionsAnswered(s.getAnsweredQuestions())
                        .completedAt(s.getCompletedAt())
                        .build())
                .collect(Collectors.toList());

        // Generate AI recommendations
        List<String> recommendations = generateRecommendations(
                overallScore, topStrengths, topWeaknesses, topicPerformance
        );

        return SkillAnalysisDTO.builder()
                .overallScore(Math.round(overallScore * 100.0) / 100.0)
                .totalSessions(sessions.size())
                .completedSessions(completedSessions.size())
                .totalQuestionsAnswered(totalQuestionsAnswered)
                .topStrengths(topStrengths)
                .topWeaknesses(topWeaknesses)
                .recommendations(recommendations)
                .topicPerformance(topicPerformance)
                .difficultyDistribution(difficultyDistribution)
                .recentSessions(recentSessions)
                .build();
    }

    @Transactional(readOnly = true)
    public TopicAnalysisDTO getTopicAnalysis(Long userId, String topic) {
        log.info("Getting topic analysis for user: {} and topic: {}", userId, topic);

        List<PracticeSession> sessions = sessionRepository.findByUserIdAndTopicOrderByCompletedAtDesc(userId, topic);
        List<PracticeSession> completedSessions = sessions.stream()
                .filter(s -> s.getCompletedAt() != null)
                .collect(Collectors.toList());

        if (completedSessions.isEmpty()) {
            return TopicAnalysisDTO.builder()
                    .topic(topic)
                    .sessionCount(0)
                    .totalQuestions(0)
                    .averageScore(0.0)
                    .commonStrengths(Collections.emptyList())
                    .commonWeaknesses(Collections.emptyList())
                    .trend("insufficient_data")
                    .build();
        }

        // Aggregate data
        Integer totalQuestions = completedSessions.stream()
                .mapToInt(PracticeSession::getAnsweredQuestions)
                .sum();

        Double averageScore = completedSessions.stream()
                .filter(s -> s.getAverageScore() != null)
                .mapToDouble(PracticeSession::getAverageScore)
                .average()
                .orElse(0.0);

        // Get all questions for this topic
        List<PracticeQuestion> questions = new ArrayList<>();
        for (PracticeSession session : completedSessions) {
            questions.addAll(questionRepository.findBySessionIdOrderByAskedAtAsc(session.getId()));
        }

        // Aggregate strengths and weaknesses
        Map<String, Integer> strengthCounts = new HashMap<>();
        Map<String, Integer> weaknessCounts = new HashMap<>();

        for (PracticeQuestion question : questions) {
            if (question.getStrengths() != null) {
                List<String> strengths = parseJsonArray(question.getStrengths());
                for (String strength : strengths) {
                    strengthCounts.put(strength, strengthCounts.getOrDefault(strength, 0) + 1);
                }
            }
            if (question.getWeaknesses() != null) {
                List<String> weaknesses = parseJsonArray(question.getWeaknesses());
                for (String weakness : weaknesses) {
                    weaknessCounts.put(weakness, weaknessCounts.getOrDefault(weakness, 0) + 1);
                }
            }
        }

        List<String> commonStrengths = strengthCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(3)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        List<String> commonWeaknesses = weaknessCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(3)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Calculate trend
        String trend = calculateTrend(completedSessions);

        return TopicAnalysisDTO.builder()
                .topic(topic)
                .sessionCount(completedSessions.size())
                .totalQuestions(totalQuestions)
                .averageScore(Math.round(averageScore * 100.0) / 100.0)
                .commonStrengths(commonStrengths)
                .commonWeaknesses(commonWeaknesses)
                .trend(trend)
                .build();
    }

    @Transactional(readOnly = true)
    public ProgressReportDTO getProgressReport(Long userId, String reportType) {
        log.info("Generating {} progress report for user: {}", reportType, userId);

        LocalDateTime startDate = calculateStartDate(reportType);
        List<PracticeSession> sessions;

        if (startDate != null) {
            sessions = sessionRepository.findByUserIdAndCompletedAtAfterOrderByCompletedAtDesc(userId, startDate);
        } else {
            sessions = sessionRepository.findByUserIdOrderByCompletedAtDesc(userId);
        }

        List<PracticeSession> completedSessions = sessions.stream()
                .filter(s -> s.getCompletedAt() != null)
                .collect(Collectors.toList());

        // Get overall skill analysis
        SkillAnalysisDTO skillAnalysis = getOverallSkillAnalysis(userId);

        // Get topic breakdown
        Set<String> topics = completedSessions.stream()
                .map(PracticeSession::getTopic)
                .collect(Collectors.toSet());

        List<TopicAnalysisDTO> topicBreakdown = topics.stream()
                .map(topic -> getTopicAnalysis(userId, topic))
                .sorted(Comparator.comparing(TopicAnalysisDTO::getAverageScore).reversed())
                .collect(Collectors.toList());

        // Build summary
        Map<String, Object> summary = new HashMap<>();
        summary.put("reportPeriod", reportType);
        summary.put("startDate", startDate);
        summary.put("endDate", LocalDateTime.now());
        summary.put("totalSessions", completedSessions.size());
        summary.put("averageScore", skillAnalysis.getOverallScore());
        summary.put("topicsExplored", topics.size());

        return ProgressReportDTO.builder()
                .reportType(reportType)
                .generatedAt(LocalDateTime.now())
                .summary(summary)
                .skillAnalysis(skillAnalysis)
                .topicBreakdown(topicBreakdown)
                .build();
    }

    @Transactional(readOnly = true)
    public List<String> getRecommendations(Long userId) {
        log.info("Getting recommendations for user: {}", userId);

        SkillAnalysisDTO analysis = getOverallSkillAnalysis(userId);

        if (analysis.getCompletedSessions() == 0) {
            return Arrays.asList(
                    "Start with your first practice session to get personalized recommendations",
                    "Choose a topic you're preparing for and set a difficulty level",
                    "Answer questions thoughtfully to receive detailed feedback"
            );
        }

        return analysis.getRecommendations();
    }

    // Helper methods

    private List<String> generateRecommendations(
            Double overallScore,
            List<String> topStrengths,
            List<String> topWeaknesses,
            Map<String, Double> topicPerformance
    ) {
        List<String> recommendations = new ArrayList<>();

        // Score-based recommendations
        if (overallScore < 5.0) {
            recommendations.add("Focus on foundational concepts. Consider starting with easier difficulty levels.");
        } else if (overallScore < 7.0) {
            recommendations.add("Good progress! Practice consistently to improve your score to above 7/10.");
        } else {
            recommendations.add("Excellent performance! Try increasing difficulty to challenge yourself further.");
        }

        // Weakness-based recommendations
        if (!topWeaknesses.isEmpty()) {
            String mainWeakness = topWeaknesses.get(0);
            recommendations.add("Address common weakness: " + mainWeakness + ". Focus practice sessions on this area.");
        }

        // Topic-based recommendations
        if (!topicPerformance.isEmpty()) {
            Map.Entry<String, Double> lowestTopic = topicPerformance.entrySet().stream()
                    .min(Map.Entry.comparingByValue())
                    .orElse(null);

            if (lowestTopic != null && lowestTopic.getValue() < 6.0) {
                recommendations.add("Your performance in " + lowestTopic.getKey() + " needs improvement. Dedicate more practice time to this topic.");
            }
        }

        // Strength-based recommendations
        if (!topStrengths.isEmpty()) {
            String mainStrength = topStrengths.get(0);
            recommendations.add("Leverage your strength in " + mainStrength + " during interviews and applications.");
        }

        // General recommendations
        recommendations.add("Practice regularly - aim for at least 2-3 sessions per week for consistent improvement.");

        return recommendations;
    }

    private String calculateTrend(List<PracticeSession> sessions) {
        if (sessions.size() < 2) {
            return "insufficient_data";
        }

        // Compare first half vs second half average scores
        int midpoint = sessions.size() / 2;
        List<PracticeSession> firstHalf = sessions.subList(0, midpoint);
        List<PracticeSession> secondHalf = sessions.subList(midpoint, sessions.size());

        double firstAvg = firstHalf.stream()
                .filter(s -> s.getAverageScore() != null)
                .mapToDouble(PracticeSession::getAverageScore)
                .average()
                .orElse(0.0);

        double secondAvg = secondHalf.stream()
                .filter(s -> s.getAverageScore() != null)
                .mapToDouble(PracticeSession::getAverageScore)
                .average()
                .orElse(0.0);

        double difference = secondAvg - firstAvg;

        if (difference > 0.5) {
            return "improving";
        } else if (difference < -0.5) {
            return "declining";
        } else {
            return "stable";
        }
    }

    private LocalDateTime calculateStartDate(String reportType) {
        LocalDateTime now = LocalDateTime.now();
        switch (reportType.toLowerCase()) {
            case "weekly":
                return now.minusWeeks(1);
            case "monthly":
                return now.minusMonths(1);
            case "quarterly":
                return now.minusMonths(3);
            case "all-time":
            default:
                return null;
        }
    }

    private SkillAnalysisDTO buildEmptyAnalysis() {
        return SkillAnalysisDTO.builder()
                .overallScore(0.0)
                .totalSessions(0)
                .completedSessions(0)
                .totalQuestionsAnswered(0)
                .topStrengths(Collections.emptyList())
                .topWeaknesses(Collections.emptyList())
                .recommendations(Arrays.asList(
                        "Start with your first practice session",
                        "Upload your resume to get personalized practice questions",
                        "Choose topics aligned with your target job roles"
                ))
                .topicPerformance(Collections.emptyMap())
                .difficultyDistribution(Collections.emptyMap())
                .recentSessions(Collections.emptyList())
                .build();
    }

    private List<String> parseJsonArray(String jsonText) {
        if (jsonText == null || jsonText.trim().isEmpty()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(jsonText, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            log.error("Error parsing JSON array: {}", jsonText, e);
            return Collections.emptyList();
        }
    }
}
