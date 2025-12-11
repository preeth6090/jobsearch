package com.jobassistant.ai.groq.config;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Metadata for a GROQ model including capabilities, limits, and cost information.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModelMetadata {
    
    /**
     * Model identifier (e.g., "llama3-70b-8192")
     */
    private String id;
    
    /**
     * Human-readable display name
     */
    private String displayName;
    
    /**
     * Model description
     */
    private String description;
    
    /**
     * Maximum context window size in tokens
     */
    private Integer maxContextTokens;
    
    /**
     * Maximum output tokens per request
     */
    private Integer maxOutputTokens;
    
    /**
     * Estimated cost per 1M input tokens (USD)
     */
    private BigDecimal costPerMillionInputTokens;
    
    /**
     * Estimated cost per 1M output tokens (USD)
     */
    private BigDecimal costPerMillionOutputTokens;
    
    /**
     * Average latency in milliseconds (for UI display)
     */
    private Integer avgLatencyMs;
    
    /**
     * Whether this model supports streaming responses
     */
    private Boolean supportsStreaming;
    
    /**
     * Required tier for access (e.g., "FREE", "BASIC", "PREMIUM")
     */
    private String requiredTier;
    
    /**
     * Whether this model is currently enabled
     */
    private Boolean enabled;
    
    /**
     * Model category (e.g., "FAST", "BALANCED", "ACCURATE")
     */
    private String category;
    
    /**
     * Daily quota limit (requests per day, null = unlimited)
     */
    private Integer dailyQuotaLimit;
    
    /**
     * Hourly quota limit (requests per hour, null = unlimited)
     */
    private Integer hourlyQuotaLimit;
}
