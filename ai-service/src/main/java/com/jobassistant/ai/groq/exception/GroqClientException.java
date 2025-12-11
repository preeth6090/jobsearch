package com.jobassistant.ai.groq.exception;

/**
 * Base exception for GROQ API client errors
 * 
 * <p>Thrown when GROQ API calls fail due to:
 * <ul>
 *   <li>Network errors</li>
 *   <li>API errors (4xx, 5xx)</li>
 *   <li>Timeout errors</li>
 *   <li>Invalid responses</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
public class GroqClientException extends RuntimeException {
    
    private final Integer statusCode;
    private final String errorCode;
    
    public GroqClientException(String message) {
        super(message);
        this.statusCode = null;
        this.errorCode = null;
    }
    
    public GroqClientException(String message, Throwable cause) {
        super(message, cause);
        this.statusCode = null;
        this.errorCode = null;
    }
    
    public GroqClientException(String message, Integer statusCode, String errorCode) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
    }
    
    public GroqClientException(String message, Integer statusCode, String errorCode, Throwable cause) {
        super(message, cause);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
    }
    
    public Integer getStatusCode() {
        return statusCode;
    }
    
    public String getErrorCode() {
        return errorCode;
    }
}
