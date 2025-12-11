package com.jobassistant.coach.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.coach.dto.*;
import com.jobassistant.coach.entity.PracticeQuestion;
import com.jobassistant.coach.entity.PracticeSession;
import com.jobassistant.coach.exception.ResourceNotFoundException;
import com.jobassistant.coach.repository.PracticeQuestionRepository;
import com.jobassistant.coach.repository.PracticeSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PracticeSessionService {
    
    private final PracticeSessionRepository sessionRepository;
    private final PracticeQuestionRepository questionRepository;
    private final AiServiceClient aiServiceClient;
    private final ObjectMapper objectMapper;
    
    /**
     * Create a new practice session with AI-generated questions
     */
    @Transactional
    public SessionDetailDTO createSession(Long userId, CreateSessionRequest request) {
        log.info("Creating practice session for user {} - topic: {}, difficulty: {}", 
                userId, request.getTopic(), request.getDifficulty());
        
        // Create session
        PracticeSession session = PracticeSession.builder()
                .userId(userId)
                .sessionName(request.getSessionName())
                .topic(request.getTopic())
                .difficulty(request.getDifficulty())
                .totalQuestions(request.getTotalQuestions())
                .answeredQuestions(0)
                .startedAt(LocalDateTime.now())
                .build();
        
        PracticeSession savedSession = sessionRepository.save(session);
        
        // Generate questions using AI service
        List<Map<String, Object>> generatedQuestions = aiServiceClient.generateQuestions(
                request.getTopic(), 
                request.getDifficulty(), 
                request.getTotalQuestions()
        );
        
        // Save questions
        List<PracticeQuestion> questions = new ArrayList<>();
        for (Map<String, Object> questionData : generatedQuestions) {
            PracticeQuestion question = PracticeQuestion.builder()
                    .session(savedSession)
                    .questionText((String) questionData.get("question"))
                    .difficulty((String) questionData.getOrDefault("difficulty", request.getDifficulty()))
                    .suggestedAnswer((String) questionData.get("suggestedAnswer"))
                    .askedAt(LocalDateTime.now())
                    .build();
            questions.add(question);
        }
        
        questionRepository.saveAll(questions);
        
        log.info("Created session {} with {} questions", savedSession.getId(), questions.size());
        
        return convertToDetailDTO(savedSession, questions);
    }
    
    /**
     * Get all sessions for a user
     */
    public Page<PracticeSessionDTO> getUserSessions(Long userId, Pageable pageable) {
        return sessionRepository.findByUserId(userId, pageable)
                .map(this::convertToDTO);
    }
    
    /**
     * Get session by ID with questions
     */
    public SessionDetailDTO getSessionById(Long sessionId, Long userId) {
        PracticeSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        List<PracticeQuestion> questions = questionRepository.findBySessionId(sessionId);
        
        return convertToDetailDTO(session, questions);
    }
    
    /**
     * Get next unanswered question in a session
     */
    public PracticeQuestionDTO getNextQuestion(Long sessionId, Long userId) {
        // Verify session belongs to user
        PracticeSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        List<PracticeQuestion> unanswered = questionRepository.findBySessionIdAndAnsweredAtIsNull(sessionId);
        
        if (unanswered.isEmpty()) {
            throw new ResourceNotFoundException("No more unanswered questions in this session");
        }
        
        return convertQuestionToDTO(unanswered.get(0));
    }
    
    /**
     * Submit answer to a question
     */
    @Transactional
    public AnswerEvaluationDTO submitAnswer(Long sessionId, Long questionId, Long userId, SubmitAnswerRequest request) {
        log.info("Submitting answer for question {} in session {}", questionId, sessionId);
        
        // Verify session belongs to user
        PracticeSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        // Get question
        PracticeQuestion question = questionRepository.findByIdAndSessionId(questionId, sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + questionId));
        
        if (question.getAnsweredAt() != null) {
            throw new IllegalStateException("Question has already been answered");
        }
        
        // Evaluate answer using AI service
        Map<String, Object> evaluation = aiServiceClient.evaluateAnswer(
                question.getQuestionText(),
                request.getAnswer(),
                question.getDifficulty()
        );
        
        // Update question with answer and evaluation
        question.setUserAnswer(request.getAnswer());
        question.setEvaluation((String) evaluation.get("evaluation"));
        question.setSuggestedAnswer((String) evaluation.get("suggestedAnswer"));
        question.setScore(convertToDouble(evaluation.get("score")));
        question.setStrengths(convertListToJson((List<String>) evaluation.get("strengths")));
        question.setWeaknesses(convertListToJson((List<String>) evaluation.get("weaknesses")));
        question.setAnsweredAt(LocalDateTime.now());
        
        questionRepository.save(question);
        
        // Update session statistics
        updateSessionStatistics(session);
        
        return AnswerEvaluationDTO.builder()
                .questionId(question.getId())
                .score(question.getScore())
                .evaluation(question.getEvaluation())
                .suggestedAnswer(question.getSuggestedAnswer())
                .strengths(parseJsonToList(question.getStrengths()))
                .weaknesses(parseJsonToList(question.getWeaknesses()))
                .answeredAt(question.getAnsweredAt())
                .build();
    }
    
    /**
     * Complete a session
     */
    @Transactional
    public PracticeSessionDTO completeSession(Long sessionId, Long userId) {
        log.info("Completing session {} for user {}", sessionId, userId);
        
        PracticeSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        if (session.getCompletedAt() != null) {
            throw new IllegalStateException("Session is already completed");
        }
        
        // Update session statistics one final time
        updateSessionStatistics(session);
        
        // Mark as completed
        session.setCompletedAt(LocalDateTime.now());
        sessionRepository.save(session);
        
        log.info("Session {} completed with average score: {}", sessionId, session.getAverageScore());
        
        return convertToDTO(session);
    }
    
    /**
     * Delete a session
     */
    @Transactional
    public void deleteSession(Long sessionId, Long userId) {
        PracticeSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        sessionRepository.deleteByIdAndUserId(sessionId, userId);
        log.info("Deleted session {} for user {}", sessionId, userId);
    }
    
    /**
     * Get session statistics
     */
    public Map<String, Object> getSessionStatistics(Long userId) {
        long totalSessions = sessionRepository.countByUserId(userId);
        long completedSessions = sessionRepository.countByUserIdAndCompletedAtIsNotNull(userId);
        
        return Map.of(
                "totalSessions", totalSessions,
                "completedSessions", completedSessions,
                "inProgressSessions", totalSessions - completedSessions
        );
    }
    
    /**
     * Update session statistics based on answered questions
     */
    private void updateSessionStatistics(PracticeSession session) {
        long answeredCount = questionRepository.countBySessionIdAndAnsweredAtIsNotNull(session.getId());
        Double averageScore = questionRepository.getAverageScoreBySessionId(session.getId());
        
        session.setAnsweredQuestions((int) answeredCount);
        session.setAverageScore(averageScore != null ? averageScore : 0.0);
        
        sessionRepository.save(session);
    }
    
    /**
     * Convert PracticeSession to DTO
     */
    private PracticeSessionDTO convertToDTO(PracticeSession session) {
        return PracticeSessionDTO.builder()
                .id(session.getId())
                .sessionName(session.getSessionName())
                .topic(session.getTopic())
                .difficulty(session.getDifficulty())
                .totalQuestions(session.getTotalQuestions())
                .answeredQuestions(session.getAnsweredQuestions())
                .averageScore(session.getAverageScore())
                .startedAt(session.getStartedAt())
                .completedAt(session.getCompletedAt())
                .build();
    }
    
    /**
     * Convert PracticeSession to DetailDTO with questions
     */
    private SessionDetailDTO convertToDetailDTO(PracticeSession session, List<PracticeQuestion> questions) {
        return SessionDetailDTO.builder()
                .id(session.getId())
                .sessionName(session.getSessionName())
                .topic(session.getTopic())
                .difficulty(session.getDifficulty())
                .totalQuestions(session.getTotalQuestions())
                .answeredQuestions(session.getAnsweredQuestions())
                .averageScore(session.getAverageScore())
                .startedAt(session.getStartedAt())
                .completedAt(session.getCompletedAt())
                .questions(questions.stream().map(this::convertQuestionToDTO).toList())
                .build();
    }
    
    /**
     * Convert PracticeQuestion to DTO
     */
    private PracticeQuestionDTO convertQuestionToDTO(PracticeQuestion question) {
        return PracticeQuestionDTO.builder()
                .id(question.getId())
                .sessionId(question.getSession().getId())
                .questionText(question.getQuestionText())
                .difficulty(question.getDifficulty())
                .userAnswer(question.getUserAnswer())
                .evaluation(question.getEvaluation())
                .suggestedAnswer(question.getSuggestedAnswer())
                .score(question.getScore())
                .strengths(parseJsonToList(question.getStrengths()))
                .weaknesses(parseJsonToList(question.getWeaknesses()))
                .askedAt(question.getAskedAt())
                .answeredAt(question.getAnsweredAt())
                .build();
    }
    
    /**
     * Parse JSON string to List<String>
     */
    private List<String> parseJsonToList(String json) {
        if (json == null || json.isEmpty()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            log.error("Error parsing JSON to list: {}", e.getMessage());
            return List.of();
        }
    }
    
    /**
     * Convert List to JSON string
     */
    private String convertListToJson(List<String> list) {
        if (list == null || list.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(list);
        } catch (JsonProcessingException e) {
            log.error("Error converting list to JSON: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Convert Object to Double safely
     */
    private Double convertToDouble(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Double) {
            return (Double) value;
        }
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        try {
            return Double.parseDouble(value.toString());
        } catch (NumberFormatException e) {
            log.error("Error converting to double: {}", value);
            return null;
        }
    }
}
