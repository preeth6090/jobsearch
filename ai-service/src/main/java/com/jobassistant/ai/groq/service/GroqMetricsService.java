package com.jobassistant.ai.groq.service;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for tracking GROQ metrics using Micrometer.
 * Provides observability into model usage, latency, token consumption, and costs.
 */
@Service
@Slf4j
public class GroqMetricsService {
    
    private final MeterRegistry meterRegistry;
    private final Map<String, Counter> requestCounters = new ConcurrentHashMap<>();
    private final Map<String, Counter> tokenCounters = new ConcurrentHashMap<>();
    private final Map<String, Timer> latencyTimers = new ConcurrentHashMap<>();
    
    public GroqMetricsService(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
        log.info("GroqMetricsService initialized with MeterRegistry");
    }
    
    /**
     * Records a successful request.
     * 
     * @param model the model used
     */
    public void recordRequest(String model, boolean success) {
        String successStr = String.valueOf(success);
        String key = model + ":" + successStr;
        
        requestCounters.computeIfAbsent(key, k -> 
            Counter.builder("groq.requests")
                    .tag("model", model)
                    .tag("success", successStr)
                    .description("Number of GROQ API requests")
                    .register(meterRegistry))
            .increment();
        
        log.debug("Recorded request metric: model={}, success={}", model, success);
    }
    
    /**
     * Records request latency.
     * 
     * @param model the model used
     * @param duration the request duration
     */
    public void recordLatency(String model, Duration duration) {
        latencyTimers.computeIfAbsent(model, m -> 
            Timer.builder("groq.latency")
                    .tag("model", m)
                    .description("GROQ API request latency")
                    .register(meterRegistry))
            .record(duration);
        
        log.debug("Recorded latency metric: model={}, duration={}ms", model, duration.toMillis());
    }
    
    /**
     * Records token usage.
     * 
     * @param model the model used
     * @param tokens the number of tokens consumed
     */
    public void recordTokens(String model, int tokens) {
        String key = model + ":total";
        
        tokenCounters.computeIfAbsent(key, k -> 
            Counter.builder("groq.tokens")
                    .tag("model", model)
                    .tag("type", "total")
                    .description("Total tokens consumed")
                    .register(meterRegistry))
            .increment(tokens);
        
        log.debug("Recorded token metric: model={}, tokens={}", model, tokens);
    }
    
    /**
     * Records input tokens.
     * 
     * @param model the model used
     * @param tokens the number of input tokens
     */
    public void recordInputTokens(String model, int tokens) {
        String key = model + ":input";
        
        tokenCounters.computeIfAbsent(key, k -> 
            Counter.builder("groq.tokens")
                    .tag("model", model)
                    .tag("type", "input")
                    .description("Input tokens consumed")
                    .register(meterRegistry))
            .increment(tokens);
    }
    
    /**
     * Records output tokens.
     * 
     * @param model the model used
     * @param tokens the number of output tokens
     */
    public void recordOutputTokens(String model, int tokens) {
        String key = model + ":output";
        
        tokenCounters.computeIfAbsent(key, k -> 
            Counter.builder("groq.tokens")
                    .tag("model", model)
                    .tag("type", "output")
                    .description("Output tokens consumed")
                    .register(meterRegistry))
            .increment(tokens);
    }
    
    /**
     * Records a model switch event.
     * 
     * @param userId the user ID (not logged if null)
     * @param fromModel the previous model
     * @param toModel the new model
     */
    public void recordModelSwitch(String userId, String fromModel, String toModel) {
        Counter.builder("groq.model.switches")
                .tag("from", fromModel != null ? fromModel : "none")
                .tag("to", toModel)
                .description("Model switch events")
                .register(meterRegistry)
                .increment();
        
        // Log without exposing user ID in metrics, but include in logs for audit
        if (userId != null) {
            log.info("User {} switched model: {} -> {}", 
                    userId.substring(0, Math.min(8, userId.length())) + "...", fromModel, toModel);
        } else {
            log.info("Model switch: {} -> {}", fromModel, toModel);
        }
    }
    
    /**
     * Records an error.
     * 
     * @param model the model that caused the error
     * @param errorType the type of error
     */
    public void recordError(String model, String errorType) {
        Counter.builder("groq.errors")
                .tag("model", model)
                .tag("error_type", errorType)
                .description("GROQ API errors")
                .register(meterRegistry)
                .increment();
        
        log.debug("Recorded error metric: model={}, error_type={}", model, errorType);
    }
}
