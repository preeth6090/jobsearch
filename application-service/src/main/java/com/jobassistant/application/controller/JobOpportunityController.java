package com.jobassistant.application.controller;

import com.jobassistant.application.dto.JobOpportunityRequestDto;
import com.jobassistant.application.dto.JobOpportunityResponseDto;
import com.jobassistant.application.service.JobOpportunityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
@Slf4j
public class JobOpportunityController {
    
    private final JobOpportunityService jobOpportunityService;
    
    @PostMapping
    public ResponseEntity<JobOpportunityResponseDto> createJobOpportunity(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody JobOpportunityRequestDto requestDto) {
        log.info("Creating job opportunity for user: {}", userId);
        JobOpportunityResponseDto response = jobOpportunityService.createJobOpportunity(userId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<JobOpportunityResponseDto> updateJobOpportunity(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody JobOpportunityRequestDto requestDto) {
        log.info("Updating job opportunity {} for user: {}", id, userId);
        JobOpportunityResponseDto response = jobOpportunityService.updateJobOpportunity(userId, id, requestDto);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<JobOpportunityResponseDto> getJobOpportunityById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Getting job opportunity {} for user: {}", id, userId);
        JobOpportunityResponseDto response = jobOpportunityService.getJobOpportunityById(userId, id);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<Page<JobOpportunityResponseDto>> getAllJobOpportunities(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting all job opportunities for user: {}", userId);
        Page<JobOpportunityResponseDto> response = jobOpportunityService.getAllJobOpportunities(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/company/{companyId}")
    public ResponseEntity<Page<JobOpportunityResponseDto>> getJobOpportunitiesByCompany(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long companyId,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting job opportunities for company {} and user: {}", companyId, userId);
        Page<JobOpportunityResponseDto> response = jobOpportunityService.getJobOpportunitiesByCompany(userId, companyId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<JobOpportunityResponseDto>> searchJobOpportunities(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam String query,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Searching job opportunities for user {} with query: {}", userId, query);
        Page<JobOpportunityResponseDto> response = jobOpportunityService.searchJobOpportunities(userId, query, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/top-matches")
    public ResponseEntity<Page<JobOpportunityResponseDto>> getTopMatches(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 10, sort = "matchScore", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting top matching job opportunities for user: {}", userId);
        Page<JobOpportunityResponseDto> response = jobOpportunityService.getTopMatches(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getJobOpportunityCount(@RequestHeader("X-User-Id") Long userId) {
        log.info("Getting job opportunity count for user: {}", userId);
        Long count = jobOpportunityService.getJobOpportunityCount(userId);
        return ResponseEntity.ok(count);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJobOpportunity(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Deleting job opportunity {} for user: {}", id, userId);
        jobOpportunityService.deleteJobOpportunity(userId, id);
        return ResponseEntity.noContent().build();
    }
}
