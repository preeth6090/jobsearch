package com.jobassistant.email.service;

import com.jobassistant.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

/**
 * AI Service Client
 * Calls ai-service for email analysis and AI operations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIServiceClient {
    
    private final WebClient.Builder webClientBuilder;
    
    @Value("${ai-service.url:http://ai-service:8086}")
    private String aiServiceUrl;
    
    /**
     * Extract insights from email
     */
    public Map<String, Object> extractInsights(String subject, String body, String category) {
        log.info("Calling AI service to extract insights for email: {}", subject);
        
        try {
            WebClient webClient = webClientBuilder.baseUrl(aiServiceUrl).build();
            
            ApiResponse<Map<String, Object>> response = webClient.post()
                    .uri("/ai/email/insights")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of(
                            "subject", subject != null ? subject : "",
                            "body", body != null ? body : "",
                            "category", category != null ? category : "OTHER"
                    ))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<Map<String, Object>>>() {})
                    .block();
            
            if (response != null && response.isSuccess() && response.getData() != null) {
                log.info("Successfully extracted insights for email: {}", subject);
                return response.getData();
            }
            
            log.warn("AI service returned null or unsuccessful response for insights");
            return Map.of(
                    "sentiment", "neutral",
                    "priority", 3,
                    "category", category != null ? category : "OTHER",
                    "keyPoints", Map.of(),
                    "suggestedActions", java.util.Collections.emptyList()
            );
            
        } catch (Exception e) {
            log.error("Error calling AI service for insights: {}", e.getMessage(), e);
            return Map.of(
                    "sentiment", "neutral",
                    "priority", 3,
                    "category", category != null ? category : "OTHER",
                    "keyPoints", Map.of(),
                    "suggestedActions", java.util.Collections.emptyList()
            );
        }
    }
    
    /**
     * Generate reply for email
     */
    public String generateReply(String subject, String body, String category) {
        log.info("Calling AI service to generate reply for email: {}", subject);
        
        try {
            WebClient webClient = webClientBuilder.baseUrl(aiServiceUrl).build();
            
            ApiResponse<String> response = webClient.post()
                    .uri("/ai/email/generate-reply")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of(
                            "subject", subject != null ? subject : "",
                            "body", body != null ? body : "",
                            "category", category != null ? category : "OTHER"
                    ))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<String>>() {})
                    .block();
            
            if (response != null && response.isSuccess() && response.getData() != null) {
                log.info("Successfully generated reply for email: {}", subject);
                return response.getData();
            }
            
            log.warn("AI service returned null or unsuccessful response for reply generation");
            return "Thank you for your email. I will review it and get back to you soon.";
            
        } catch (Exception e) {
            log.error("Error calling AI service for reply generation: {}", e.getMessage(), e);
            return "Thank you for your email. I will review it and get back to you soon.";
        }
    }
    
    /**
     * Classify if email is job-related
     */
    public boolean classifyEmail(String subject, String body) {
        log.info("Calling AI service to classify email: {}", subject);
        
        try {
            WebClient webClient = webClientBuilder.baseUrl(aiServiceUrl).build();
            
            ApiResponse<Boolean> response = webClient.post()
                    .uri("/ai/email/classify")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of(
                            "subject", subject != null ? subject : "",
                            "body", body != null ? body : ""
                    ))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<Boolean>>() {})
                    .block();
            
            if (response != null && response.isSuccess() && response.getData() != null) {
                log.info("Email classified as job-related: {}", response.getData());
                return response.getData();
            }
            
            return false;
            
        } catch (Exception e) {
            log.error("Error calling AI service for classification: {}", e.getMessage(), e);
            return false;
        }
    }
    
    /**
     * Categorize email
     */
    public String categorizeEmail(String subject, String body) {
        log.info("Calling AI service to categorize email: {}", subject);
        
        try {
            WebClient webClient = webClientBuilder.baseUrl(aiServiceUrl).build();
            
            ApiResponse<String> response = webClient.post()
                    .uri("/ai/email/categorize")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of(
                            "subject", subject != null ? subject : "",
                            "body", body != null ? body : ""
                    ))
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<String>>() {})
                    .block();
            
            if (response != null && response.isSuccess() && response.getData() != null) {
                log.info("Email categorized as: {}", response.getData());
                return response.getData();
            }
            
            return "OTHER";
            
        } catch (Exception e) {
            log.error("Error calling AI service for categorization: {}", e.getMessage(), e);
            return "OTHER";
        }
    }
}
