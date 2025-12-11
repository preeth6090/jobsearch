package com.jobassistant.email.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.email.client.ApplicationServiceClient;
import com.jobassistant.email.entity.Email;
import com.jobassistant.email.repository.EmailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Email Classification Service
 * Integrates with AI Service for email classification
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailClassificationService {
    
    private final EmailRepository emailRepository;
    private final AIServiceClient aiServiceClient;
    private final ObjectMapper objectMapper;
    private final ApplicationServiceClient applicationServiceClient;
    
    /**
     * Classify email using AI Service (async)
     */
    @Async
    @Transactional
    public void classifyEmail(Email email) {
        log.info("Classifying email: {} - Subject: {}", email.getMessageId(), email.getSubject());
        
        try {
            // Skip if body is empty
            if (email.getBody() == null || email.getBody().trim().isEmpty()) {
                log.warn("Skipping classification for email with empty body: {}", email.getMessageId());
                email.setIsProcessed(true);
                email.setProcessedAt(LocalDateTime.now());
                emailRepository.save(email);
                return;
            }
            
            // Call AI Service for classification using AIServiceClient
            boolean isJobRelated = aiServiceClient.classifyEmail(email.getSubject(), email.getBody());
            
            email.setIsJobRelated(isJobRelated);
            
            if (isJobRelated) {
                // Categorize email using AIServiceClient
                String category = aiServiceClient.categorizeEmail(email.getSubject(), email.getBody());
                email.setCategory(category);
                email.setClassificationConfidence(0.85);
                
                // Extract insights using AIServiceClient
                Map<String, Object> insights = aiServiceClient.extractInsights(
                        email.getSubject(), 
                        email.getBody(), 
                        category
                );
                
                // Store insights as extracted data
                insights.put("category", category);
                email.setExtractedData(convertToJson(insights));
                
                // Auto-create application for job-related emails
                try {
                    Long applicationId = applicationServiceClient.createApplication(
                            email.getUserId(), 
                            insights
                    );
                    if (applicationId != null) {
                        log.info("Auto-created application {} from email {}", 
                                applicationId, email.getMessageId());
                    }
                } catch (Exception e) {
                    log.error("Error auto-creating application from email {}", 
                            email.getMessageId(), e);
                    // Don't fail email classification if auto-creation fails
                }
            }
            
            email.setIsProcessed(true);
            email.setProcessedAt(LocalDateTime.now());
            
            emailRepository.save(email);
            
            log.info("Email classified successfully. Job-related: {}, Category: {}", 
                    isJobRelated, email.getCategory());
            
        } catch (Exception e) {
            log.error("Error classifying email: {}", email.getMessageId(), e);
        }
    }
    
    /**
     * Convert map to JSON string
     */
    private String convertToJson(Map<String, Object> data) {
        try {
            return objectMapper.writeValueAsString(data);
        } catch (JsonProcessingException e) {
            log.error("Error converting data to JSON", e);
            return "{}";
        }
    }
}
