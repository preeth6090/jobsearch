package com.jobassistant.coach.controller;

import com.jobassistant.coach.dto.*;
import com.jobassistant.coach.service.PracticeSessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/coach/sessions")
@RequiredArgsConstructor
@Slf4j
public class PracticeSessionController {
    
    private final PracticeSessionService practiceSessionService;
    
    /**
     * Create a new practice session
     */
    @PostMapping
    public ResponseEntity<SessionDetailDTO> createSession(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody CreateSessionRequest request) {
        
        log.info("Creating practice session for user {}", userId);
        SessionDetailDTO session = practiceSessionService.createSession(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(session);
    }
    
    /**
     * Get all sessions for the authenticated user
     */
    @GetMapping
    public ResponseEntity<Page<PracticeSessionDTO>> getUserSessions(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "startedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? 
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<PracticeSessionDTO> sessions = practiceSessionService.getUserSessions(userId, pageable);
        return ResponseEntity.ok(sessions);
    }
    
    /**
     * Get session by ID with all questions
     */
    @GetMapping("/{sessionId}")
    public ResponseEntity<SessionDetailDTO> getSessionById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long sessionId) {
        
        SessionDetailDTO session = practiceSessionService.getSessionById(sessionId, userId);
        return ResponseEntity.ok(session);
    }
    
    /**
     * Get next unanswered question in a session
     */
    @GetMapping("/{sessionId}/next-question")
    public ResponseEntity<PracticeQuestionDTO> getNextQuestion(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long sessionId) {
        
        log.info("Getting next question for session {} by user {}", sessionId, userId);
        PracticeQuestionDTO question = practiceSessionService.getNextQuestion(sessionId, userId);
        return ResponseEntity.ok(question);
    }
    
    /**
     * Submit answer to a question
     */
    @PostMapping("/{sessionId}/questions/{questionId}/answer")
    public ResponseEntity<AnswerEvaluationDTO> submitAnswer(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long sessionId,
            @PathVariable Long questionId,
            @Valid @RequestBody SubmitAnswerRequest request) {
        
        log.info("Submitting answer for question {} in session {} by user {}", 
                questionId, sessionId, userId);
        AnswerEvaluationDTO evaluation = practiceSessionService.submitAnswer(
                sessionId, questionId, userId, request);
        return ResponseEntity.ok(evaluation);
    }
    
    /**
     * Complete a session
     */
    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<PracticeSessionDTO> completeSession(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long sessionId) {
        
        log.info("Completing session {} for user {}", sessionId, userId);
        PracticeSessionDTO session = practiceSessionService.completeSession(sessionId, userId);
        return ResponseEntity.ok(session);
    }
    
    /**
     * Delete a session
     */
    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> deleteSession(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long sessionId) {
        
        log.info("Deleting session {} for user {}", sessionId, userId);
        practiceSessionService.deleteSession(sessionId, userId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Get session statistics for the authenticated user
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getSessionStatistics(
            @RequestHeader("X-User-Id") Long userId) {
        
        Map<String, Object> statistics = practiceSessionService.getSessionStatistics(userId);
        return ResponseEntity.ok(statistics);
    }
}
