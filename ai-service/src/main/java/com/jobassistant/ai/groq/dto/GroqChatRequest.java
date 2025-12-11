package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for GROQ Chat Completions API
 * 
 * <p>Follows OpenAI-compatible chat completions format.
 * Required fields: model, messages
 * Optional fields: temperature, max_tokens, top_p, stream, etc.
 * 
 * @see <a href="https://console.groq.com/docs/api-reference">GROQ API Reference</a>
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class GroqChatRequest {
    
    /**
     * Model to use for completion
     * Examples: llama3-8b-8192, llama3-70b-8192, mixtral-8x7b-32768
     */
    @NotBlank(message = "Model must not be blank")
    private String model;
    
    /**
     * List of messages in the conversation
     * Must contain at least one message
     */
    @NotEmpty(message = "Messages list must not be empty")
    @Valid
    private List<Message> messages;
    
    /**
     * Sampling temperature (0.0 to 2.0)
     * Higher values = more random, Lower values = more deterministic
     */
    private Double temperature;
    
    /**
     * Maximum number of tokens to generate
     */
    @JsonProperty("max_tokens")
    @Positive(message = "Max tokens must be positive")
    private Integer maxTokens;
    
    /**
     * Top-p sampling (0.0 to 1.0)
     * Alternative to temperature for controlling randomness
     */
    @JsonProperty("top_p")
    private Double topP;
    
    /**
     * Stop sequences - API will stop generating when it encounters these
     */
    private List<String> stop;
    
    /**
     * Whether to stream the response
     * Default: false (not supported in current implementation)
     */
    private Boolean stream;
    
    /**
     * Number of completions to generate
     * Default: 1
     */
    private Integer n;
}
