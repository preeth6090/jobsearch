package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for chat endpoint
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatRequest {
    
    /**
     * User's prompt/question
     */
    @NotBlank(message = "Prompt must not be blank")
    @Size(max = 10000, message = "Prompt must not exceed 10000 characters")
    private String prompt;
    
    /**
     * Optional system prompt for AI instructions
     */
    @Size(max = 5000, message = "System prompt must not exceed 5000 characters")
    private String systemPrompt;
    
    /**
     * Optional conversation history
     */
    private List<Message> conversationHistory;
    
    /**
     * Optional model override
     */
    private String model;
    
    /**
     * Optional temperature override (0.0 to 2.0)
     */
    private Double temperature;
    
    /**
     * Optional max tokens override
     */
    private Integer maxTokens;
}
