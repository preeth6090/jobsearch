package com.jobassistant.email.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.LocalDate;
import java.util.Map;

/**
 * Application Service Client
 * Communicates with application-service to create job applications
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ApplicationServiceClient {
    
    private final WebClient.Builder webClientBuilder;
    
    @Value("${application.service.url:http://localhost:8083}")
    private String applicationServiceUrl;
    
    /**
     * Create a job application from extracted email data
     */
    public Long createApplication(Long userId, Map<String, Object> extractedData) {
        try {
            log.info("Creating application for user {} from email data", userId);
            
            WebClient webClient = webClientBuilder
                    .baseUrl(applicationServiceUrl)
                    .defaultHeader("X-User-Id", String.valueOf(userId))
                    .build();
            
            // Extract company and job information
            String companyName = (String) extractedData.getOrDefault("company", "Unknown Company");
            String jobTitle = (String) extractedData.getOrDefault("jobTitle", "Unknown Position");
            String jobUrl = (String) extractedData.getOrDefault("jobUrl", "");
            String location = (String) extractedData.getOrDefault("location", "");
            
            // First, check if company exists or create it
            Long companyId = getOrCreateCompany(webClient, companyName, location);
            
            if (companyId == null) {
                log.error("Failed to get or create company: {}", companyName);
                return null;
            }
            
            // Then create job opportunity
            Long jobId = createJobOpportunity(webClient, companyId, jobTitle, jobUrl, location);
            
            if (jobId == null) {
                log.error("Failed to create job opportunity: {}", jobTitle);
                return null;
            }
            
            // Finally, create application
            Long applicationId = createJobApplication(webClient, jobId, extractedData);
            
            if (applicationId != null) {
                log.info("Successfully created application {} for user {}", applicationId, userId);
            }
            
            return applicationId;
            
        } catch (Exception e) {
            log.error("Error creating application from email data", e);
            return null;
        }
    }
    
    /**
     * Get existing company or create new one
     */
    @SuppressWarnings("unchecked")
    private Long getOrCreateCompany(WebClient webClient, String companyName, String location) {
        try {
            // Search for existing company
            Map<String, Object> searchResponse = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/v1/companies/search")
                            .queryParam("query", companyName)
                            .queryParam("size", 1)
                            .build())
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            if (searchResponse != null && searchResponse.containsKey("data")) {
                Map<String, Object> data = (Map<String, Object>) searchResponse.get("data");
                if (data != null && data.containsKey("content")) {
                    java.util.List<Map<String, Object>> companies = 
                            (java.util.List<Map<String, Object>>) data.get("content");
                    if (!companies.isEmpty()) {
                        Object id = companies.get(0).get("id");
                        return id instanceof Number ? ((Number) id).longValue() : null;
                    }
                }
            }
            
            // Company not found, create new one
            Map<String, Object> createRequest = Map.of(
                    "name", companyName,
                    "location", location != null ? location : "",
                    "industry", "",
                    "website", ""
            );
            
            Map<String, Object> createResponse = webClient.post()
                    .uri("/api/v1/companies")
                    .bodyValue(createRequest)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            if (createResponse != null && createResponse.containsKey("data")) {
                Map<String, Object> company = (Map<String, Object>) createResponse.get("data");
                Object id = company.get("id");
                return id instanceof Number ? ((Number) id).longValue() : null;
            }
            
            return null;
            
        } catch (Exception e) {
            log.error("Error getting or creating company: {}", companyName, e);
            return null;
        }
    }
    
    /**
     * Create job opportunity
     */
    @SuppressWarnings("unchecked")
    private Long createJobOpportunity(WebClient webClient, Long companyId, String title, String url, String location) {
        try {
            Map<String, Object> request = Map.of(
                    "companyId", companyId,
                    "title", title,
                    "location", location != null ? location : "",
                    "jobUrl", url != null ? url : "",
                    "description", "",
                    "requirements", ""
            );
            
            Map<String, Object> response = webClient.post()
                    .uri("/api/v1/jobs")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            if (response != null && response.containsKey("data")) {
                Map<String, Object> job = (Map<String, Object>) response.get("data");
                Object id = job.get("id");
                return id instanceof Number ? ((Number) id).longValue() : null;
            }
            
            return null;
            
        } catch (Exception e) {
            log.error("Error creating job opportunity: {}", title, e);
            return null;
        }
    }
    
    /**
     * Create job application
     */
    @SuppressWarnings("unchecked")
    private Long createJobApplication(WebClient webClient, Long jobId, Map<String, Object> extractedData) {
        try {
            // Determine status based on email category
            String category = (String) extractedData.getOrDefault("category", "OTHER");
            String status = determineStatusFromCategory(category);
            
            // Extract application date
            String appliedDateStr = (String) extractedData.get("appliedDate");
            LocalDate appliedDate = appliedDateStr != null ? 
                    LocalDate.parse(appliedDateStr) : LocalDate.now();
            
            Map<String, Object> request = Map.of(
                    "jobId", jobId,
                    "status", status,
                    "appliedDate", appliedDate.toString(),
                    "resumeVersion", extractedData.getOrDefault("resumeVersion", ""),
                    "coverLetterUsed", extractedData.getOrDefault("coverLetterUsed", ""),
                    "notes", "Auto-created from email"
            );
            
            Map<String, Object> response = webClient.post()
                    .uri("/api/v1/applications")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();
            
            if (response != null && response.containsKey("data")) {
                Map<String, Object> application = (Map<String, Object>) response.get("data");
                Object id = application.get("id");
                return id instanceof Number ? ((Number) id).longValue() : null;
            }
            
            return null;
            
        } catch (Exception e) {
            log.error("Error creating application for job {}", jobId, e);
            return null;
        }
    }
    
    /**
     * Determine application status from email category
     */
    private String determineStatusFromCategory(String category) {
        return switch (category) {
            case "INTERVIEW" -> "INTERVIEW_SCHEDULED";
            case "OFFER" -> "OFFER_RECEIVED";
            case "REJECTION" -> "REJECTED";
            case "JOB_DESCRIPTION" -> "APPLIED";
            default -> "WISHLIST";
        };
    }
}
