package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Token usage information from GROQ API
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Usage {
    
    /**
     * Number of tokens in the prompt
     */
    @JsonProperty("prompt_tokens")
    private Integer promptTokens;
    
    /**
     * Number of tokens in the completion
     */
    @JsonProperty("completion_tokens")
    private Integer completionTokens;
    
    /**
     * Total tokens used (prompt + completion)
     */
    @JsonProperty("total_tokens")
    private Integer totalTokens;
}
