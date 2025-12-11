package com.jobassistant.application.controller;

import com.jobassistant.application.dto.ApplicationRequestDto;
import com.jobassistant.application.dto.ApplicationResponseDto;
import com.jobassistant.application.dto.ApplicationStatusUpdateDto;
import com.jobassistant.application.service.ApplicationService;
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

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
@Slf4j
public class ApplicationController {
    
    private final ApplicationService applicationService;
    
    @PostMapping
    public ResponseEntity<ApplicationResponseDto> createApplication(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody ApplicationRequestDto requestDto) {
        log.info("Creating application for user: {}", userId);
        ApplicationResponseDto response = applicationService.createApplication(userId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApplicationResponseDto> updateApplication(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody ApplicationRequestDto requestDto) {
        log.info("Updating application {} for user: {}", id, userId);
        ApplicationResponseDto response = applicationService.updateApplication(userId, id, requestDto);
        return ResponseEntity.ok(response);
    }
    
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApplicationResponseDto> updateApplicationStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody ApplicationStatusUpdateDto statusDto) {
        log.info("Updating status of application {} for user: {}", id, userId);
        ApplicationResponseDto response = applicationService.updateApplicationStatus(userId, id, statusDto);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApplicationResponseDto> getApplicationById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Getting application {} for user: {}", id, userId);
        ApplicationResponseDto response = applicationService.getApplicationById(userId, id);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<Page<ApplicationResponseDto>> getAllApplications(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 20, sort = "appliedDate", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting all applications for user: {}", userId);
        Page<ApplicationResponseDto> response = applicationService.getAllApplications(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<ApplicationResponseDto>> getApplicationsByStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String status,
            @PageableDefault(size = 20, sort = "appliedDate", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting applications with status {} for user: {}", status, userId);
        Page<ApplicationResponseDto> response = applicationService.getApplicationsByStatus(userId, status, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/job/{jobId}")
    public ResponseEntity<Page<ApplicationResponseDto>> getApplicationsByJob(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long jobId,
            @PageableDefault(size = 20, sort = "appliedDate", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting applications for job {} and user: {}", jobId, userId);
        Page<ApplicationResponseDto> response = applicationService.getApplicationsByJob(userId, jobId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/company/{companyId}")
    public ResponseEntity<Page<ApplicationResponseDto>> getApplicationsByCompany(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long companyId,
            @PageableDefault(size = 20, sort = "appliedDate", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting applications for company {} and user: {}", companyId, userId);
        Page<ApplicationResponseDto> response = applicationService.getApplicationsByCompany(userId, companyId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/date-range")
    public ResponseEntity<List<ApplicationResponseDto>> getApplicationsByDateRange(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        log.info("Getting applications between {} and {} for user: {}", startDate, endDate, userId);
        List<ApplicationResponseDto> response = applicationService.getApplicationsByDateRange(userId, startDate, endDate);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getApplicationCount(@RequestHeader("X-User-Id") Long userId) {
        log.info("Getting application count for user: {}", userId);
        Long count = applicationService.getApplicationCount(userId);
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/count/status/{status}")
    public ResponseEntity<Long> getApplicationCountByStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String status) {
        log.info("Getting application count with status {} for user: {}", status, userId);
        Long count = applicationService.getApplicationCountByStatus(userId, status);
        return ResponseEntity.ok(count);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Deleting application {} for user: {}", id, userId);
        applicationService.deleteApplication(userId, id);
        return ResponseEntity.noContent().build();
    }
}
