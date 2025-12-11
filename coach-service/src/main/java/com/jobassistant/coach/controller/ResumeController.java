package com.jobassistant.coach.controller;

import com.jobassistant.coach.dto.ResumeDTO;
import com.jobassistant.coach.dto.ResumeUploadResponse;
import com.jobassistant.coach.service.ResumeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/coach/resume")
@RequiredArgsConstructor
@Slf4j
public class ResumeController {
    
    private final ResumeService resumeService;
    
    /**
     * Upload a resume
     */
    @PostMapping("/upload")
    public ResponseEntity<ResumeUploadResponse> uploadResume(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "isPrimary", defaultValue = "false") boolean isPrimary) {
        
        log.info("Resume upload request from user: {}, isPrimary: {}", userId, isPrimary);
        ResumeUploadResponse response = resumeService.uploadResume(file, userId, isPrimary);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    /**
     * Get all resumes for the authenticated user
     */
    @GetMapping
    public ResponseEntity<Page<ResumeDTO>> getUserResumes(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "uploadedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? 
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<ResumeDTO> resumes = resumeService.getUserResumes(userId, pageable);
        return ResponseEntity.ok(resumes);
    }
    
    /**
     * Get primary resume for the authenticated user
     */
    @GetMapping("/primary")
    public ResponseEntity<ResumeDTO> getPrimaryResume(
            @RequestHeader("X-User-Id") Long userId) {
        
        Optional<ResumeDTO> primaryResume = resumeService.getPrimaryResume(userId);
        return primaryResume
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get resume by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ResumeDTO> getResumeById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        ResumeDTO resume = resumeService.getResumeById(id, userId);
        return ResponseEntity.ok(resume);
    }
    
    /**
     * Set resume as primary
     */
    @PutMapping("/{id}/set-primary")
    public ResponseEntity<ResumeDTO> setPrimaryResume(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("Setting resume {} as primary for user {}", id, userId);
        ResumeDTO resume = resumeService.setPrimaryResume(id, userId);
        return ResponseEntity.ok(resume);
    }
    
    /**
     * Delete resume
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResume(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("Deleting resume {} for user {}", id, userId);
        resumeService.deleteResume(id, userId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Trigger resume parsing manually
     */
    @PostMapping("/{id}/parse")
    public ResponseEntity<ResumeDTO> triggerParsing(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("Manually triggering parsing for resume {} by user {}", id, userId);
        resumeService.parseResumeAsync(id, userId);
        ResumeDTO resume = resumeService.getResumeById(id, userId);
        return ResponseEntity.ok(resume);
    }
}
