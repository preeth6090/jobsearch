package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for chat endpoint
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatResponse {
    
    /**
     * AI-generated reply
     */
    private String reply;
    
    /**
     * Model used for generation
     */
    private String model;
    
    /**
     * Token usage information
     */
    private Usage usage;
    
    /**
     * Request completion time in milliseconds
     */
    private Long durationMs;
}
