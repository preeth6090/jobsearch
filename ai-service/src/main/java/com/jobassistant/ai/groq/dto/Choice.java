package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a completion choice in the GROQ response
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Choice {
    
    /**
     * Index of this choice
     */
    private Integer index;
    
    /**
     * The generated message
     */
    private Message message;
    
    /**
     * Reason for completion
     * Values: "stop", "length", "content_filter"
     */
    @JsonProperty("finish_reason")
    private String finishReason;
}
