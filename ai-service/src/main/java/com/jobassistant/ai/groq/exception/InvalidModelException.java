package com.jobassistant.ai.groq.exception;

/**
 * Exception thrown when a requested model is not in the whitelist or is disabled.
 */
public class InvalidModelException extends RuntimeException {
    
    private final String requestedModel;
    private final String reason;
    
    public InvalidModelException(String requestedModel, String reason) {
        super(String.format("Invalid model '%s': %s", requestedModel, reason));
        this.requestedModel = requestedModel;
        this.reason = reason;
    }
    
    public String getRequestedModel() {
        return requestedModel;
    }
    
    public String getReason() {
        return reason;
    }
}
