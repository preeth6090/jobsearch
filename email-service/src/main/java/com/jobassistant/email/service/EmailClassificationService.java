package com.jobassistant.email.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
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
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;
    
    @Value("${ai.service.url}")
    private String aiServiceUrl;
    
    /**
     * Classify email using AI Service (async)
     */
    @Async
    @Transactional
    public void classifyEmail(Email email) {
        log.info("Classifying email: {}", email.getMessageId());
        
        try {
            // Call AI Service for classification
            boolean isJobRelated = classifyJobRelated(email.getSubject(), email.getBody());
            
            email.setIsJobRelated(isJobRelated);
            
            if (isJobRelated) {
                // Categorize email
                String category = categorizeEmail(email.getSubject(), email.getBody());
                email.setCategory(category);
                email.setClassificationConfidence(0.85); // Placeholder
                
                // Extract structured data
                Map<String, Object> extractedData = extractEmailData(email.getSubject(), email.getBody());
                email.setExtractedData(convertToJson(extractedData));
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
     * Check if email is job-related
     */
    private boolean classifyJobRelated(String subject, String body) {
        try {
            WebClient webClient = webClientBuilder
                    .baseUrl(aiServiceUrl)
                    .build();
            
            Map<String, String> request = Map.of(
                    "subject", subject != null ? subject : "",
                    "body", body != null ? body.substring(0, Math.min(body.length(), 1000)) : ""
            );
            
            // Call AI Service endpoint (placeholder - actual endpoint to be implemented)
            Boolean result = webClient.post()
                    .uri("/ai/email/classify")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Boolean.class)
                    .block();
            
            return result != null && result;
            
        } catch (Exception e) {
            log.warn("Error calling AI service for classification, defaulting to false", e);
            return false;
        }
    }
    
    /**
     * Categorize job-related email
     */
    private String categorizeEmail(String subject, String body) {
        try {
            WebClient webClient = webClientBuilder
                    .baseUrl(aiServiceUrl)
                    .build();
            
            Map<String, String> request = Map.of(
                    "subject", subject != null ? subject : "",
                    "body", body != null ? body.substring(0, Math.min(body.length(), 1000)) : ""
            );
            
            String category = webClient.post()
                    .uri("/ai/email/categorize")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            
            return category != null ? category : "OTHER";
            
        } catch (Exception e) {
            log.warn("Error calling AI service for categorization", e);
            return "OTHER";
        }
    }
    
    /**
     * Extract structured data from email
     */
    @SuppressWarnings("unchecked")
    private Map<String, Object> extractEmailData(String subject, String body) {
        try {
            WebClient webClient = webClientBuilder
                    .baseUrl(aiServiceUrl)
                    .build();
            
            Map<String, String> request = Map.of(
                    "subject", subject != null ? subject : "",
                    "body", body != null ? body.substring(0, Math.min(body.length(), 2000)) : ""
            );
            
            Map<String, Object> data = webClient.post()
                    .uri("/ai/email/extract")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            return data != null ? data : Map.of();
            
        } catch (Exception e) {
            log.warn("Error calling AI service for data extraction", e);
            return Map.of();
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
