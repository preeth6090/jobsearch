package com.jobassistant.ai.groq.exception;

/**
 * Exception thrown when a model usage quota is exceeded.
 */
public class QuotaExceededException extends RuntimeException {
    
    private final String model;
    private final String quotaType;
    private final Integer limit;
    
    public QuotaExceededException(String model, String quotaType, Integer limit) {
        super(String.format("Quota exceeded for model '%s': %s limit of %d reached", 
                model, quotaType, limit));
        this.model = model;
        this.quotaType = quotaType;
        this.limit = limit;
    }
    
    public String getModel() {
        return model;
    }
    
    public String getQuotaType() {
        return quotaType;
    }
    
    public Integer getLimit() {
        return limit;
    }
}
