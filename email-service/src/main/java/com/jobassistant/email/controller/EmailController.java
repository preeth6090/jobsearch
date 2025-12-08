package com.jobassistant.email.controller;

import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.util.SecurityUtil;
import com.jobassistant.email.dto.EmailDto;
import com.jobassistant.email.service.EmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Email Controller
 * Manages email listing and viewing
 */
@RestController
@RequestMapping("/api/v1/email")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Emails", description = "Email listing and management endpoints")
public class EmailController {
    
    private final EmailService emailService;
    private final com.jobassistant.email.service.EmailAccountService emailAccountService;
    
    /**
     * List emails with filters
     */
    @GetMapping
    @Operation(summary = "List emails", description = "Get paginated list of emails with optional filters")
    public ResponseEntity<ApiResponse<Page<EmailDto>>> listEmails(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean jobRelated,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "receivedAt,desc") String sort) {
        
        log.info("GET /api/v1/email - List emails (category: {}, jobRelated: {})", category, jobRelated);
        
        Long userId = SecurityUtil.getCurrentUserId();
        
        // Parse sort parameter
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC 
                : Sort.Direction.DESC;
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));
        
        Page<EmailDto> emails = emailService.getEmails(userId, category, jobRelated, pageable);
        
        return ResponseEntity.ok(ApiResponse.success(emails));
    }
    
    /**
     * Get job-related emails
     */
    @GetMapping("/job-emails")
    @Operation(summary = "List job emails", description = "Get paginated list of job-related emails")
    public ResponseEntity<ApiResponse<Page<EmailDto>>> listJobEmails(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "receivedAt,desc") String sort) {
            
        log.info("GET /api/v1/email/job-emails - List job emails");
        return listEmails(null, true, page, size, sort);
    }

    /**
     * Get emails by category
     */
    @GetMapping("/category/{category}")
    @Operation(summary = "List emails by category", description = "Get paginated list of emails for a specific category")
    public ResponseEntity<ApiResponse<Page<EmailDto>>> listEmailsByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "receivedAt,desc") String sort) {
            
        log.info("GET /api/v1/email/category/{} - List emails by category", category);
        return listEmails(category, null, page, size, sort);
    }

    /**
     * Sync all accounts
     */
    @PostMapping("/sync")
    @Operation(summary = "Sync all", description = "Trigger sync for all connected accounts")
    public ResponseEntity<ApiResponse<String>> syncAll() {
        log.info("POST /api/v1/email/sync - Trigger global sync");
        Long userId = SecurityUtil.getCurrentUserId();
        // Since we don't have a specific global sync method exposed yet, we'll iterate or mock.
        // For now, let's verify accounts exist first.
        var accounts = emailAccountService.getEmailAccounts(userId);
        if (accounts.isEmpty()) {
             return ResponseEntity.ok(ApiResponse.success("No accounts to sync", "No connected accounts found"));
        }
        // Trigger sync for each
        for (var acc : accounts) {
            emailAccountService.triggerSync(userId, acc.getId());
        }
        return ResponseEntity.ok(ApiResponse.success("Sync started for " + accounts.size() + " accounts", "Sync initiated"));
    }

    /**
     * Get email by ID
     */
    @GetMapping("/{id}")
    @Operation(summary = "Get email", description = "Get email details by ID")
    public ResponseEntity<ApiResponse<EmailDto>> getEmail(@PathVariable Long id) {
        log.info("GET /api/v1/email/{} - Get email", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        EmailDto email = emailService.getEmail(userId, id);
        
        return ResponseEntity.ok(ApiResponse.success(email));
    }
}
