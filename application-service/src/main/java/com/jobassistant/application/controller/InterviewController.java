package com.jobassistant.application.controller;

import com.jobassistant.application.dto.InterviewRequestDto;
import com.jobassistant.application.dto.InterviewResponseDto;
import com.jobassistant.application.dto.InterviewStatusUpdateDto;
import com.jobassistant.application.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/interviews")
@RequiredArgsConstructor
@Slf4j
public class InterviewController {
    
    private final InterviewService interviewService;
    
    @PostMapping
    public ResponseEntity<InterviewResponseDto> createInterview(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody InterviewRequestDto requestDto) {
        log.info("Creating interview for user: {}", userId);
        InterviewResponseDto response = interviewService.createInterview(userId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<InterviewResponseDto> updateInterview(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody InterviewRequestDto requestDto) {
        log.info("Updating interview {} for user: {}", id, userId);
        InterviewResponseDto response = interviewService.updateInterview(userId, id, requestDto);
        return ResponseEntity.ok(response);
    }
    
    @PatchMapping("/{id}/status")
    public ResponseEntity<InterviewResponseDto> updateInterviewStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody InterviewStatusUpdateDto statusDto) {
        log.info("Updating status of interview {} for user: {}", id, userId);
        InterviewResponseDto response = interviewService.updateInterviewStatus(userId, id, statusDto);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<InterviewResponseDto> getInterviewById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Getting interview {} for user: {}", id, userId);
        InterviewResponseDto response = interviewService.getInterviewById(userId, id);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<Page<InterviewResponseDto>> getAllInterviews(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 20, sort = "scheduledAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting all interviews for user: {}", userId);
        Page<InterviewResponseDto> response = interviewService.getAllInterviews(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<Page<InterviewResponseDto>> getInterviewsByApplication(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long applicationId,
            @PageableDefault(size = 20, sort = "scheduledAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting interviews for application {} and user: {}", applicationId, userId);
        Page<InterviewResponseDto> response = interviewService.getInterviewsByApplication(userId, applicationId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<InterviewResponseDto>> getInterviewsByStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String status,
            @PageableDefault(size = 20, sort = "scheduledAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting interviews with status {} for user: {}", status, userId);
        Page<InterviewResponseDto> response = interviewService.getInterviewsByStatus(userId, status, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/date-range")
    public ResponseEntity<List<InterviewResponseDto>> getInterviewsByDateRange(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        log.info("Getting interviews between {} and {} for user: {}", startDate, endDate, userId);
        List<InterviewResponseDto> response = interviewService.getInterviewsByDateRange(userId, startDate, endDate);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/upcoming")
    public ResponseEntity<List<InterviewResponseDto>> getUpcomingInterviews(
            @RequestHeader("X-User-Id") Long userId) {
        log.info("Getting upcoming interviews for user: {}", userId);
        List<InterviewResponseDto> response = interviewService.getUpcomingInterviews(userId);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getInterviewCount(@RequestHeader("X-User-Id") Long userId) {
        log.info("Getting interview count for user: {}", userId);
        Long count = interviewService.getInterviewCount(userId);
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/count/status/{status}")
    public ResponseEntity<Long> getInterviewCountByStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String status) {
        log.info("Getting interview count with status {} for user: {}", status, userId);
        Long count = interviewService.getInterviewCountByStatus(userId, status);
        return ResponseEntity.ok(count);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInterview(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Deleting interview {} for user: {}", id, userId);
        interviewService.deleteInterview(userId, id);
        return ResponseEntity.noContent().build();
    }
}
