package com.jobassistant.ai.groq.config;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * GROQ API configuration properties
 * 
 * <p>Configuration properties for GROQ LLM API integration.
 * All values are externalized and should be provided via application.yml
 * or environment variables.
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Validated
@ConfigurationProperties(prefix = "groq.api")
public class GroqProperties {
    
    /**
     * GROQ API key (should be set via environment variable GROQ_API_KEY)
     */
    @NotBlank(message = "GROQ API key must not be blank")
    private String key;
    
    /**
     * GROQ API base URL
     * Default: https://api.groq.com/openai/v1
     */
    @NotBlank(message = "GROQ API URL must not be blank")
    private String url = "https://api.groq.com/openai/v1";
    
    /**
     * Default model to use for chat completions
     * Available models:
     * - llama3-8b-8192 (fast, 8B parameters)
     * - llama3-70b-8192 (balanced, 70B parameters)
     * - mixtral-8x7b-32768 (long context, 32K tokens)
     */
    @NotBlank(message = "GROQ default model must not be blank")
    private String defaultModel = "llama3-70b-8192";
    
    /**
     * Connection timeout in milliseconds
     */
    private int connectTimeout = 10000;
    
    /**
     * Read timeout in milliseconds
     */
    private int readTimeout = 30000;
    
    /**
     * Maximum retry attempts for failed requests
     */
    private int maxRetryAttempts = 3;
    
    /**
     * Retry backoff delay in milliseconds
     */
    private long retryBackoffMs = 1000;
    
    /**
     * Default temperature for responses (0.0 to 2.0)
     * Lower = more focused, Higher = more creative
     */
    private double defaultTemperature = 0.7;
    
    /**
     * Default max tokens for responses
     */
    private int defaultMaxTokens = 1024;
    
    /**
     * Whether to enable request logging (disable in production for security)
     */
    private boolean enableRequestLogging = false;
}
