package com.jobassistant.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Google Gemini API service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {
    
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;
    
    @Value("${gemini.api.key}")
    private String apiKey;
    
    @Value("${gemini.api.url}")
    private String apiUrl;
    
    @Value("${gemini.api.model}")
    private String model;
    
    /**
     * Generate content using Gemini API
     */
    @Cacheable(value = "gemini-responses", key = "#prompt", unless = "#result == null")
    public String generateContent(String prompt) {
        log.info("Calling Gemini API with model: {}", model);
        
        try {
            // Build request body
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(
                    Map.of("parts", List.of(
                            Map.of("text", prompt)
                    ))
            ));
            
            // Call Gemini API
            String endpoint = "%s/%s:generateContent?key=%s".formatted(apiUrl, model, apiKey);
            
            WebClient webClient = webClientBuilder
                    .baseUrl(endpoint)
                    .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                    .build();
            
            String response = webClient.post()
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            
            // Parse response
            JsonNode jsonResponse = objectMapper.readTree(response);
            String generatedText = jsonResponse
                    .path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
            
            log.info("Gemini API call successful");
            return generatedText;
            
        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage());
            
            // Check if it's a quota/rate limit error
            if (e.getMessage() != null && (e.getMessage().contains("429") || 
                e.getMessage().contains("quota") || 
                e.getMessage().contains("RESOURCE_EXHAUSTED"))) {
                log.warn("Gemini API quota exceeded. Returning null to trigger fallback.");
                return null; // Allow fallback to GROQ or default behavior
            }
            
            throw new RuntimeException("Failed to generate content from Gemini API", e);
        }
    }
    
    /**
     * Generate structured JSON response
     */
    public Map<String, Object> generateStructuredContent(String prompt) {
        String response = generateContent(prompt);
        
        try {
            // Try to parse as JSON
            return objectMapper.readValue(response, Map.class);
        } catch (Exception e) {
            log.warn("Response is not valid JSON, returning as text");
            return Map.of("text", response);
        }
    }
}
