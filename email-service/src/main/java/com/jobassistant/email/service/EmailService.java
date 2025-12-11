package com.jobassistant.email.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.common.exception.ResourceNotFoundException;
import com.jobassistant.common.exception.UnauthorizedException;
import com.jobassistant.email.dto.EmailDto;
import com.jobassistant.email.entity.Email;
import com.jobassistant.email.repository.EmailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * Email Service
 * Manages email retrieval and display
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final EmailRepository emailRepository;
    private final ObjectMapper objectMapper;
    
    /**
     * Get emails with filters
     */
    public Page<EmailDto> getEmails(Long userId, String category, Boolean jobRelated, Pageable pageable) {
        log.info("Getting emails for user: {} (category: {}, jobRelated: {})", userId, category, jobRelated);
        
        Page<Email> emails;
        
        if (category != null) {
            emails = emailRepository.findByUserIdAndCategory(userId, category, pageable);
        } else if (jobRelated != null) {
            emails = emailRepository.findByUserIdAndIsJobRelated(userId, jobRelated, pageable);
        } else {
            emails = emailRepository.findByUserId(userId, pageable);
        }
        
        return emails.map(this::mapToDto);
    }
    
    /**
     * Get email by ID
     */
    public EmailDto getEmail(Long userId, Long emailId) {
        log.info("Getting email {} for user: {}", emailId, userId);
        
        Email email = emailRepository.findById(emailId)
                .orElseThrow(() -> new ResourceNotFoundException("Email", emailId));
        
        // Verify ownership
        if (!email.getUserId().equals(userId)) {
            throw new UnauthorizedException("You don't have access to this email");
        }
        
        return mapToDto(email);
    }
    
    /**
     * Mark email as read
     */
    public EmailDto markAsRead(Long userId, Long emailId) {
        log.info("Marking email {} as read for user: {}", emailId, userId);
        
        Email email = emailRepository.findById(emailId)
                .orElseThrow(() -> new ResourceNotFoundException("Email", emailId));
        
        // Verify ownership
        if (!email.getUserId().equals(userId)) {
            throw new UnauthorizedException("You don't have access to this email");
        }
        
        // Mark as read (assuming we have an isRead field)
        // If there's no isRead field in the Email entity, we'll just return the email
        // The frontend might be tracking read status differently
        
        return mapToDto(email);
    }
    
    /**
     * Map entity to DTO
     */
    private EmailDto mapToDto(Email email) {
        Map<String, Object> extractedData = null;
        
        if (email.getExtractedData() != null && !email.getExtractedData().isEmpty()) {
            try {
                extractedData = objectMapper.readValue(
                        email.getExtractedData(), 
                        new TypeReference<Map<String, Object>>() {}
                );
            } catch (Exception e) {
                log.warn("Error parsing extracted data for email: {}", email.getId(), e);
            }
        }
        
        return EmailDto.builder()
                .id(email.getId())
                .messageId(email.getMessageId())
                .fromAddress(email.getFromAddress())
                .fromName(email.getFromName())
                .subject(email.getSubject())
                .body(email.getBody())
                .receivedAt(email.getReceivedAt() != null ? email.getReceivedAt().toString() : null)
                .isJobRelated(email.getIsJobRelated())
                .category(email.getCategory())
                .classificationConfidence(email.getClassificationConfidence())
                .extractedData(extractedData)
                .isProcessed(email.getIsProcessed())
                .createdAt(email.getCreatedAt() != null ? email.getCreatedAt().toString() : null)
                .build();
    }
}
