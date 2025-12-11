package com.jobassistant.ai.groq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.ai.groq.config.GroqProperties;
import com.jobassistant.ai.groq.dto.*;
import com.jobassistant.ai.groq.exception.GroqClientException;
import com.jobassistant.ai.groq.exception.GroqRateLimitException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/**
 * Service for interacting with GROQ LLM API
 * 
 * <p>This service provides methods for:
 * <ul>
 *   <li>Chat completions with system and user prompts</li>
 *   <li>Conversation management with message history</li>
 *   <li>Interview coaching features</li>
 *   <li>Email summarization</li>
 *   <li>Text scoring and evaluation</li>
 * </ul>
 * 
 * <p>Features:
 * <ul>
 *   <li>Automatic retry with exponential backoff</li>
 *   <li>Timeout handling</li>
 *   <li>Rate limit detection and handling</li>
 *   <li>Comprehensive error handling</li>
 *   <li>Request/response logging</li>
 *   <li>Token usage tracking</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Slf4j
@Service
public class GroqAIService {
    
    private final WebClient groqWebClient;
    private final GroqProperties groqProperties;
    private final ObjectMapper objectMapper;
    private final ModelRegistry modelRegistry;
    private final QuotaTracker quotaTracker;
    private final GroqMetricsService metricsService;
    
    private static final String CHAT_COMPLETIONS_ENDPOINT = "/chat/completions";
    
    public GroqAIService(
            @Qualifier("groqWebClient") WebClient groqWebClient,
            GroqProperties groqProperties,
            ObjectMapper objectMapper,
            ModelRegistry modelRegistry,
            QuotaTracker quotaTracker,
            GroqMetricsService metricsService) {
        this.groqWebClient = groqWebClient;
        this.groqProperties = groqProperties;
        this.objectMapper = objectMapper;
        this.modelRegistry = modelRegistry;
        this.quotaTracker = quotaTracker;
        this.metricsService = metricsService;
    }
    
    /**
     * Simple chat completion with system and user prompts
     * 
     * @param systemPrompt instructions for AI behavior
     * @param userPrompt user's question or input
     * @return AI-generated response
     * @throws GroqClientException if API call fails
     */
    public String chat(String systemPrompt, String userPrompt) {
        return chat(systemPrompt, userPrompt, null);
    }
    
    /**
     * Simple chat completion with optional model selection
     * 
     * @param systemPrompt instructions for AI behavior
     * @param userPrompt user's question or input
     * @param requestedModel optional model to use (null = default)
     * @return AI-generated response
     * @throws GroqClientException if API call fails
     */
    public String chat(String systemPrompt, String userPrompt, String requestedModel) {
        log.debug("Chat request - System prompt length: {}, User prompt length: {}, Model: {}", 
                systemPrompt != null ? systemPrompt.length() : 0, 
                userPrompt != null ? userPrompt.length() : 0,
                requestedModel != null ? requestedModel : "default");
        
        List<Message> messages = new ArrayList<>();
        if (systemPrompt != null && !systemPrompt.isBlank()) {
            messages.add(Message.system(systemPrompt));
        }
        messages.add(Message.user(userPrompt));
        
        GroqChatResponse response = chat(messages, null, null, requestedModel);
        return response.getFirstContent();
    }
    
    /**
     * Chat completion with conversation history
     * 
     * @param messages list of conversation messages
     * @return complete GROQ response with usage info
     * @throws GroqClientException if API call fails
     */
    public GroqChatResponse chat(List<Message> messages) {
        return chat(messages, null, null, null);
    }
    
    /**
     * Chat completion with custom parameters
     * 
     * @param messages list of conversation messages
     * @param temperature sampling temperature (null = use default)
     * @param maxTokens maximum tokens to generate (null = use default)
     * @return complete GROQ response
     * @throws GroqClientException if API call fails
     */
    public GroqChatResponse chat(List<Message> messages, Double temperature, Integer maxTokens) {
        return chat(messages, temperature, maxTokens, null);
    }
    
    /**
     * Chat completion with custom parameters and model selection
     * 
     * @param messages list of conversation messages
     * @param temperature sampling temperature (null = use default)
     * @param maxTokens maximum tokens to generate (null = use default)
     * @param requestedModel optional model to use (null = default)
     * @return complete GROQ response
     * @throws GroqClientException if API call fails
     */
    public GroqChatResponse chat(List<Message> messages, Double temperature, Integer maxTokens, String requestedModel) {
        long startTime = System.currentTimeMillis();
        
        // Validate input size before processing
        validateInputSize(messages);
        
        // Resolve and validate model
        String model = modelRegistry.resolveModel(requestedModel);
        
        // Check quota before making request
        quotaTracker.checkAndIncrementQuota(model);
        
        // Get model metadata for enforcing limits
        com.jobassistant.ai.groq.config.ModelMetadata metadata = modelRegistry.getModelMetadata(model);
        
        // Enforce max token cap
        Integer effectiveMaxTokens = maxTokens != null ? maxTokens : groqProperties.getDefaultMaxTokens();
        if (effectiveMaxTokens > metadata.getMaxOutputTokens()) {
            log.warn("Requested maxTokens {} exceeds model limit {}, capping to limit", 
                    effectiveMaxTokens, metadata.getMaxOutputTokens());
            effectiveMaxTokens = metadata.getMaxOutputTokens();
        }
        
        GroqChatRequest request = GroqChatRequest.builder()
                .model(model)
                .messages(messages)
                .temperature(temperature != null ? temperature : groqProperties.getDefaultTemperature())
                .maxTokens(effectiveMaxTokens)
                .build();
        
        try {
            log.info("Calling GROQ API - Model: {}, Messages: {}", request.getModel(), messages.size());
            
            GroqChatResponse response = groqWebClient
                    .post()
                    .uri(CHAT_COMPLETIONS_ENDPOINT)
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(GroqChatResponse.class)
                    .retryWhen(createRetrySpec())
                    .onErrorMap(this::mapWebClientException)
                    .block();
            
            long duration = System.currentTimeMillis() - startTime;
            
            // Record metrics
            metricsService.recordRequest(model, true);
            metricsService.recordLatency(model, Duration.ofMillis(duration));
            if (response.getUsage() != null) {
                if (response.getUsage().getTotalTokens() != null) {
                    metricsService.recordTokens(model, response.getUsage().getTotalTokens());
                }
                if (response.getUsage().getPromptTokens() != null) {
                    metricsService.recordInputTokens(model, response.getUsage().getPromptTokens());
                }
                if (response.getUsage().getCompletionTokens() != null) {
                    metricsService.recordOutputTokens(model, response.getUsage().getCompletionTokens());
                }
            }
            
            logSuccess(response, duration);
            
            return response;
            
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - startTime;
            metricsService.recordRequest(model, false);
            metricsService.recordError(model, e.getClass().getSimpleName());
            logError(e, duration);
            throw e;
        }
    }
    
    /**
     * Generate interview question based on role and topic
     * 
     * @param role job role (e.g., "Software Engineer")
     * @param topic topic/skill (e.g., "Java", "System Design")
     * @param difficulty difficulty level (e.g., "Easy", "Medium", "Hard")
     * @return generated interview question
     */
    public String generateInterviewQuestion(String role, String topic, String difficulty) {
        String systemPrompt = String.format(
                "You are an expert technical interviewer. Generate a %s difficulty " +
                "interview question for a %s position focusing on %s. " +
                "Provide only the question without any explanation.",
                difficulty, role, topic
        );
        
        String userPrompt = String.format(
                "Generate a %s interview question about %s for a %s role.",
                difficulty, topic, role
        );
        
        return chat(systemPrompt, userPrompt);
    }
    
    /**
     * Evaluate interview answer and provide feedback
     * 
     * @param question the interview question
     * @param answer candidate's answer
     * @param expectedKeyPoints optional list of expected key points
     * @return evaluation with score and feedback
     */
    public String evaluateInterviewAnswer(String question, String answer, String expectedKeyPoints) {
        String systemPrompt = "You are an expert technical interviewer. Evaluate the candidate's " +
                "answer to the interview question. Provide: 1) Score (0-10), 2) Strengths, " +
                "3) Areas for improvement, 4) Missing key points. Be constructive and specific.";
        
        String userPrompt = String.format(
                "Question: %s\n\nCandidate's Answer: %s\n\nExpected Key Points: %s\n\nProvide evaluation:",
                question, answer, expectedKeyPoints != null ? expectedKeyPoints : "None specified"
        );
        
        return chat(systemPrompt, userPrompt);
    }
    
    /**
     * Summarize email content
     * 
     * @param subject email subject
     * @param body email body
     * @param maxLength maximum summary length in words
     * @return concise summary
     */
    public String summarizeEmail(String subject, String body, int maxLength) {
        String systemPrompt = String.format(
                "You are an expert at summarizing emails. Create a concise summary " +
                "of maximum %d words focusing on key points and action items.", maxLength
        );
        
        String userPrompt = String.format(
                "Subject: %s\n\nBody: %s\n\nProvide summary:", subject, body
        );
        
        return chat(systemPrompt, userPrompt);
    }
    
    /**
     * Score text quality (e.g., resume, cover letter)
     * 
     * @param textType type of text (e.g., "resume", "cover letter")
     * @param content text content to score
     * @return scoring with feedback
     */
    public String scoreText(String textType, String content) {
        String systemPrompt = String.format(
                "You are an expert career coach. Score this %s on a scale of 0-100 " +
                "and provide specific feedback on: 1) Overall score, 2) Strengths, " +
                "3) Weaknesses, 4) Actionable improvements. Be honest and constructive.",
                textType
        );
        
        String userPrompt = String.format("%s:\n\n%s", textType, content);
        
        return chat(systemPrompt, userPrompt);
    }
    
    /**
     * Generic text generation with custom prompt
     * 
     * @param prompt user prompt
     * @return AI-generated text
     */
    public String generate(String prompt) {
        return chat(null, prompt);
    }
    
    /**
     * Creates retry specification with exponential backoff
     */
    private Retry createRetrySpec() {
        return Retry.backoff(groqProperties.getMaxRetryAttempts(), 
                        Duration.ofMillis(groqProperties.getRetryBackoffMs()))
                .filter(throwable -> isRetryableException(throwable))
                .doBeforeRetry(retrySignal -> 
                    log.warn("Retrying GROQ API call - Attempt: {}, Reason: {}", 
                            retrySignal.totalRetries() + 1, 
                            retrySignal.failure().getMessage())
                );
    }
    
    /**
     * Determines if exception is retryable
     */
    private boolean isRetryableException(Throwable throwable) {
        if (throwable instanceof WebClientResponseException webClientEx) {
            int statusCode = webClientEx.getStatusCode().value();
            // Retry on 5xx errors and 429 (rate limit)
            return statusCode >= 500 || statusCode == 429;
        }
        // Retry on network errors
        return throwable instanceof java.net.ConnectException ||
               throwable instanceof java.util.concurrent.TimeoutException;
    }
    
    /**
     * Maps WebClient exceptions to custom exceptions
     */
    private Throwable mapWebClientException(Throwable throwable) {
        // If this is a retry exhausted exception, extract the original cause
        if (throwable.getClass().getName().contains("RetryExhaustedException")) {
            Throwable cause = throwable.getCause();
            if (cause != null) {
                return mapWebClientException(cause);
            }
        }
        
        if (throwable instanceof WebClientResponseException webClientEx) {
            int statusCode = webClientEx.getStatusCode().value();
            String responseBody = webClientEx.getResponseBodyAsString();
            
            // Handle rate limiting
            if (statusCode == 429) {
                Long retryAfter = extractRetryAfter(webClientEx);
                return new GroqRateLimitException(
                        "GROQ API rate limit exceeded. Please retry after " + retryAfter + " seconds.",
                        retryAfter
                );
            }
            
            // Handle other errors
            String errorMessage = extractErrorMessage(responseBody);
            String errorCode = extractErrorCode(statusCode);
            
            return new GroqClientException(
                    String.format("GROQ API error: %s (Status: %d)", errorMessage, statusCode),
                    statusCode,
                    errorCode,
                    throwable
            );
        }
        
        // Handle timeout
        if (throwable instanceof java.util.concurrent.TimeoutException) {
            return new GroqClientException(
                    "GROQ API request timeout after " + groqProperties.getReadTimeout() + "ms",
                    throwable
            );
        }
        
        // Handle network errors
        return new GroqClientException("GROQ API network error: " + throwable.getMessage(), throwable);
    }
    
    /**
     * Extracts retry-after header from rate limit response
     */
    private Long extractRetryAfter(WebClientResponseException ex) {
        try {
            String retryAfter = ex.getHeaders().getFirst("Retry-After");
            return retryAfter != null ? Long.parseLong(retryAfter) : 60L;
        } catch (NumberFormatException e) {
            return 60L; // Default to 60 seconds
        }
    }
    
    /**
     * Extracts error message from response body
     */
    private String extractErrorMessage(String responseBody) {
        try {
            JsonNode jsonNode = objectMapper.readTree(responseBody);
            JsonNode error = jsonNode.path("error");
            if (!error.isMissingNode()) {
                return error.path("message").asText("Unknown error");
            }
        } catch (Exception e) {
            log.debug("Could not parse error response body", e);
        }
        return "Unknown error occurred";
    }
    
    /**
     * Maps HTTP status code to error code
     */
    private String extractErrorCode(int statusCode) {
        return switch (statusCode) {
            case 400 -> "BAD_REQUEST";
            case 401 -> "UNAUTHORIZED";
            case 403 -> "FORBIDDEN";
            case 404 -> "NOT_FOUND";
            case 429 -> "RATE_LIMIT_EXCEEDED";
            case 500 -> "INTERNAL_SERVER_ERROR";
            case 503 -> "SERVICE_UNAVAILABLE";
            default -> "UNKNOWN_ERROR";
        };
    }
    
    /**
     * Logs successful API call
     */
    private void logSuccess(GroqChatResponse response, long duration) {
        if (response != null && response.getUsage() != null) {
            log.info("GROQ API success - Model: {}, Duration: {}ms, Tokens: {} (prompt: {}, completion: {})",
                    response.getModel(),
                    duration,
                    response.getUsage().getTotalTokens(),
                    response.getUsage().getPromptTokens(),
                    response.getUsage().getCompletionTokens()
            );
        } else {
            log.info("GROQ API success - Duration: {}ms", duration);
        }
    }
    
    /**
     * Logs failed API call
     */
    private void logError(Exception e, long duration) {
        if (e instanceof GroqRateLimitException rateLimitEx) {
            log.warn("GROQ API rate limit exceeded - Duration: {}ms, Retry after: {}s",
                    duration, rateLimitEx.getRetryAfterSeconds());
        } else if (e instanceof GroqClientException clientEx) {
            log.error("GROQ API error - Duration: {}ms, Status: {}, Code: {}, Message: {}",
                    duration, clientEx.getStatusCode(), clientEx.getErrorCode(), clientEx.getMessage());
        } else {
            log.error("GROQ API unexpected error - Duration: {}ms", duration, e);
        }
    }
    
    /**
     * Validates input size to enforce guardrails
     * 
     * <p>Enforces maximum limits:
     * <ul>
     *   <li>Single message: 50,000 characters</li>
     *   <li>Total conversation: 100,000 characters</li>
     * </ul>
     * 
     * @param messages list of messages to validate
     * @throws com.jobassistant.ai.groq.exception.InputTooLargeException if input exceeds limits
     */
    private void validateInputSize(List<Message> messages) {
        if (messages == null || messages.isEmpty()) {
            return;
        }
        
        final int MAX_SINGLE_MESSAGE_CHARS = 50_000;
        final int MAX_TOTAL_CONVERSATION_CHARS = 100_000;
        
        int totalChars = 0;
        
        for (Message message : messages) {
            String content = message.getContent();
            if (content != null) {
                int messageLength = content.length();
                totalChars += messageLength;
                
                // Check single message limit
                if (messageLength > MAX_SINGLE_MESSAGE_CHARS) {
                    throw new com.jobassistant.ai.groq.exception.InputTooLargeException(
                        "Single message", messageLength, MAX_SINGLE_MESSAGE_CHARS);
                }
            }
        }
        
        // Check total conversation limit
        if (totalChars > MAX_TOTAL_CONVERSATION_CHARS) {
            throw new com.jobassistant.ai.groq.exception.InputTooLargeException(
                "Total conversation", totalChars, MAX_TOTAL_CONVERSATION_CHARS);
        }
        
        log.debug("Input validation passed: {} messages, {} total characters", messages.size(), totalChars);
    }
}
