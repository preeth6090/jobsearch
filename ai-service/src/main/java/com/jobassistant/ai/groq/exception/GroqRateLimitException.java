package com.jobassistant.ai.groq.exception;

/**
 * Exception thrown when GROQ API rate limit is exceeded
 * 
 * <p>Indicates that too many requests have been made to the GROQ API
 * and the client should implement backoff/retry logic.
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
public class GroqRateLimitException extends GroqClientException {
    
    private final Long retryAfterSeconds;
    
    public GroqRateLimitException(String message) {
        super(message, 429, "RATE_LIMIT_EXCEEDED");
        this.retryAfterSeconds = null;
    }
    
    public GroqRateLimitException(String message, Long retryAfterSeconds) {
        super(message, 429, "RATE_LIMIT_EXCEEDED");
        this.retryAfterSeconds = retryAfterSeconds;
    }
    
    public Long getRetryAfterSeconds() {
        return retryAfterSeconds;
    }
}
