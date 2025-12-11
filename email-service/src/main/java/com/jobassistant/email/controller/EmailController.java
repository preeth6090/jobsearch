package com.jobassistant.email.controller;

import com.google.api.services.gmail.model.Message;
import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.util.SecurityUtil;
import com.jobassistant.email.dto.EmailDto;
import com.jobassistant.email.service.EmailService;
import com.jobassistant.email.service.GmailSendService;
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
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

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
    private final GmailSendService gmailSendService;
    private final com.jobassistant.email.service.AIServiceClient aiServiceClient;
    
    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    @Operation(summary = "Health check", description = "Check if email service is running")
    public ResponseEntity<ApiResponse<Map<String, String>>> health() {
        return ResponseEntity.ok(ApiResponse.success(
            Map.of("status", "UP", "service", "email-service"),
            "Email service is healthy"
        ));
    }
    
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
    
    /**
     * Send email
     */
    @PostMapping("/send")
    @Operation(summary = "Send email", description = "Send email via Gmail")
    public ResponseEntity<ApiResponse<Map<String, String>>> sendEmail(
            @RequestParam String to,
            @RequestParam(required = false) String cc,
            @RequestParam(required = false) String bcc,
            @RequestParam String subject,
            @RequestParam String body,
            @RequestParam(required = false) MultipartFile[] attachments,
            @RequestParam(required = false) String inReplyTo) {
        
        log.info("POST /api/v1/email/send - Send email to: {}", to);
        
        Long userId = SecurityUtil.getCurrentUserId();
        
        Message sentMessage = gmailSendService.sendEmail(
                userId,
                to,
                cc,
                bcc,
                subject,
                body,
                attachments,
                inReplyTo
        );
        
        return ResponseEntity.ok(ApiResponse.success(
                Map.of(
                        "messageId", sentMessage.getId(),
                        "threadId", sentMessage.getThreadId() != null ? sentMessage.getThreadId() : ""
                ),
                "Email sent successfully"
        ));
    }
    
    /**
     * Analyze email - Extract AI insights
     */
    @PostMapping("/{id}/analyze")
    @Operation(summary = "Analyze email", description = "Extract AI-powered insights from email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeEmail(@PathVariable Long id) {
        log.info("POST /api/v1/email/{}/analyze - Analyze email", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        EmailDto email = emailService.getEmail(userId, id);
        
        Map<String, Object> insights = aiServiceClient.extractInsights(
                email.getSubject(),
                email.getBody(),
                email.getCategory()
        );
        
        return ResponseEntity.ok(ApiResponse.success(insights, "Email analyzed successfully"));
    }
    
    /**
     * Generate reply for email
     */
    @PostMapping("/{id}/generate-reply")
    @Operation(summary = "Generate reply", description = "Generate AI-powered reply for email")
    public ResponseEntity<ApiResponse<Map<String, String>>> generateReply(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request) {
        
        log.info("POST /api/v1/email/{}/generate-reply - Generate reply", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        EmailDto email = emailService.getEmail(userId, id);
        
        String tone = request != null ? request.get("tone") : "professional";
        log.info("Generating reply with tone: {}", tone);
        
        String reply = aiServiceClient.generateReply(
                email.getSubject(),
                email.getBody(),
                email.getCategory()
        );
        
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("content", reply),
                "Reply generated successfully"
        ));
    }
    
    /**
     * Mark email as read
     */
    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark as read", description = "Mark email as read")
    public ResponseEntity<ApiResponse<EmailDto>> markAsRead(@PathVariable Long id) {
        log.info("PATCH /api/v1/email/{}/read - Mark as read", id);
        
        Long userId = SecurityUtil.getCurrentUserId();
        EmailDto email = emailService.markAsRead(userId, id);
        
        return ResponseEntity.ok(ApiResponse.success(email, "Email marked as read"));
    }
}
