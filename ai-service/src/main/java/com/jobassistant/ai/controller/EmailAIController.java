package com.jobassistant.ai.controller;

import com.jobassistant.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Email AI Controller
 * Handles AI-powered email classification and processing
 */
@RestController
@RequestMapping("/ai/email")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Email AI", description = "AI-powered email classification and extraction")
public class EmailAIController {
    
    private final com.jobassistant.ai.service.EmailParsingService emailParsingService;
    
    /**
     * Classify if email is job-related
     */
    @PostMapping("/classify")
    @Operation(summary = "Classify email", description = "Determine if email is job-related")
    public ResponseEntity<ApiResponse<Boolean>> classifyEmail(@RequestBody Map<String, String> request) {
        log.info("POST /ai/email/classify - Classify email");
        
        String subject = request.getOrDefault("subject", "");
        String body = request.getOrDefault("body", "");
        
        boolean isJobRelated = emailParsingService.isJobRelated(subject, body);
        
        return ResponseEntity.ok(ApiResponse.success(isJobRelated));
    }
    
    /**
     * Categorize job-related email
     */
    @PostMapping("/categorize")
    @Operation(summary = "Categorize email", description = "Categorize job-related email")
    public ResponseEntity<ApiResponse<String>> categorizeEmail(@RequestBody Map<String, String> request) {
        log.info("POST /ai/email/categorize - Categorize email");
        
        String subject = request.getOrDefault("subject", "");
        String body = request.getOrDefault("body", "");
        
        String category = emailParsingService.categorizeEmail(subject, body);
        
        return ResponseEntity.ok(ApiResponse.success(category));
    }
    
    /**
     * Extract structured data from email
     */
    @PostMapping("/extract")
    @Operation(summary = "Extract data", description = "Extract structured data from email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> extractData(@RequestBody Map<String, String> request) {
        log.info("POST /ai/email/extract - Extract data from email");
        
        String subject = request.getOrDefault("subject", "");
        String body = request.getOrDefault("body", "");
        
        Map<String, Object> extractedData = emailParsingService.extractEmailData(subject, body);
        
        return ResponseEntity.ok(ApiResponse.success(extractedData));
    }
    
    /**
     * Generate reply for email
     */
    @PostMapping("/generate-reply")
    @Operation(summary = "Generate reply", description = "Generate AI-drafted reply for email")
    public ResponseEntity<ApiResponse<String>> generateReply(@RequestBody Map<String, String> request) {
        log.info("POST /ai/email/generate-reply - Generate reply");
        
        String subject = request.getOrDefault("subject", "");
        String body = request.getOrDefault("body", "");
        String category = request.getOrDefault("category", "");
        
        String reply = emailParsingService.generateReply(subject, body, category);
        
        return ResponseEntity.ok(ApiResponse.success(reply));
    }
}
