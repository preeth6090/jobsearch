package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO from GROQ Chat Completions API
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GroqChatResponse {
    
    /**
     * Unique identifier for this completion
     */
    private String id;
    
    /**
     * Object type (always "chat.completion")
     */
    private String object;
    
    /**
     * Unix timestamp of when the completion was created
     */
    private Long created;
    
    /**
     * Model used for completion
     */
    private String model;
    
    /**
     * List of completion choices
     * Usually contains one choice unless n > 1
     */
    private List<Choice> choices;
    
    /**
     * Token usage information
     */
    private Usage usage;
    
    /**
     * System fingerprint (optional)
     */
    @JsonProperty("system_fingerprint")
    private String systemFingerprint;
    
    /**
     * Helper method to get the first completion text
     */
    public String getFirstContent() {
        if (choices != null && !choices.isEmpty()) {
            Message message = choices.get(0).getMessage();
            return message != null ? message.getContent() : null;
        }
        return null;
    }
}
