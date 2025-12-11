package com.jobassistant.ai.groq.exception;

/**
 * Exception thrown when input size exceeds maximum allowed limits
 * 
 * <p>This exception is used to enforce input size guardrails and prevent:
 * <ul>
 *   <li>Excessive API costs from oversized prompts</li>
 *   <li>Timeouts from processing large inputs</li>
 *   <li>Context window violations</li>
 *   <li>DoS attacks via large payloads</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
public class InputTooLargeException extends RuntimeException {
    
    private final int inputSize;
    private final int maxSize;
    private final String inputType;
    
    /**
     * Constructs exception with size details
     * 
     * @param inputType type of input (e.g., "prompt", "message", "conversation")
     * @param inputSize actual size in characters
     * @param maxSize maximum allowed size
     */
    public InputTooLargeException(String inputType, int inputSize, int maxSize) {
        super(String.format("%s size (%d characters) exceeds maximum allowed (%d characters)", 
            inputType, inputSize, maxSize));
        this.inputType = inputType;
        this.inputSize = inputSize;
        this.maxSize = maxSize;
    }
    
    public int getInputSize() {
        return inputSize;
    }
    
    public int getMaxSize() {
        return maxSize;
    }
    
    public String getInputType() {
        return inputType;
    }
}
