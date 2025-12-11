package com.jobassistant.ai.groq.service;

import com.jobassistant.ai.groq.config.GroqProperties;
import com.jobassistant.ai.groq.config.ModelMetadata;
import com.jobassistant.ai.groq.exception.InvalidModelException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Registry for managing allowed GROQ models and their metadata.
 * Provides model validation, metadata lookup, and whitelist management.
 */
@Service
@Slf4j
public class ModelRegistry {
    
    private final Map<String, ModelMetadata> allowedModels;
    private final String defaultModel;
    
    public ModelRegistry(GroqProperties groqProperties) {
        this.defaultModel = groqProperties.getDefaultModel();
        this.allowedModels = initializeModelWhitelist();
        log.info("ModelRegistry initialized with {} allowed models, default: {}", 
                allowedModels.size(), defaultModel);
    }
    
    /**
     * Initialize the model whitelist with metadata.
     * Updated Dec 2025 with current production models from https://console.groq.com/docs/models
     * DEPRECATED: llama3-8b-8192, llama3-70b-8192, mixtral-8x7b-32768, gemma-7b-it
     */
    private Map<String, ModelMetadata> initializeModelWhitelist() {
        Map<String, ModelMetadata> models = new HashMap<>();
        
        // Fast model - llama-3.1-8b-instant (560 tps, 131K context)
        models.put("llama-3.1-8b-instant", ModelMetadata.builder()
                .id("llama-3.1-8b-instant")
                .displayName("Meta Llama 3.1 8B")
                .description("Fast responses with excellent quality (default)")
                .maxContextTokens(131072)
                .maxOutputTokens(131072)
                .costPerMillionInputTokens(new BigDecimal("0.05"))
                .costPerMillionOutputTokens(new BigDecimal("0.08"))
                .avgLatencyMs(500)
                .supportsStreaming(true)
                .requiredTier("FREE")
                .enabled(true)
                .category("FAST")
                .dailyQuotaLimit(14400)  // 30 RPM base = 14.4K RPD
                .hourlyQuotaLimit(1800)
                .build());
        
        // Balanced model - llama-3.3-70b-versatile (280 tps, 131K context)
        models.put("llama-3.3-70b-versatile", ModelMetadata.builder()
                .id("llama-3.3-70b-versatile")
                .displayName("Meta Llama 3.3 70B")
                .description("Balanced quality and performance for complex tasks")
                .maxContextTokens(131072)
                .maxOutputTokens(32768)
                .costPerMillionInputTokens(new BigDecimal("0.59"))
                .costPerMillionOutputTokens(new BigDecimal("0.79"))
                .avgLatencyMs(1500)
                .supportsStreaming(true)
                .requiredTier("FREE")
                .enabled(true)
                .category("BALANCED")
                .dailyQuotaLimit(1000)  // 1K RPD
                .hourlyQuotaLimit(30)
                .build());
        
        return models;
    }
    
    /**
     * Validates that the requested model is in the whitelist and enabled.
     * 
     * @param modelId the model to validate
     * @throws InvalidModelException if model is not allowed or disabled
     */
    public void validateModel(String modelId) {
        if (modelId == null || modelId.isBlank()) {
            throw new InvalidModelException(modelId, "Model ID cannot be null or empty");
        }
        
        if (!allowedModels.containsKey(modelId)) {
            log.warn("Attempted to use non-whitelisted model: {}", modelId);
            throw new InvalidModelException(modelId, 
                    "Model not in whitelist. Allowed models: " + String.join(", ", allowedModels.keySet()));
        }
        
        ModelMetadata metadata = allowedModels.get(modelId);
        if (!Boolean.TRUE.equals(metadata.getEnabled())) {
            log.warn("Attempted to use disabled model: {}", modelId);
            throw new InvalidModelException(modelId, "Model is currently disabled");
        }
    }
    
    /**
     * Gets the model to use - either the requested model or the default.
     * Validates the model before returning.
     * 
     * @param requestedModel the requested model (can be null)
     * @return the validated model ID to use
     */
    public String resolveModel(String requestedModel) {
        String modelToUse = (requestedModel != null && !requestedModel.isBlank()) 
                ? requestedModel 
                : defaultModel;
        
        validateModel(modelToUse);
        return modelToUse;
    }
    
    /**
     * Gets metadata for a specific model.
     * 
     * @param modelId the model ID
     * @return the model metadata
     * @throws InvalidModelException if model is not in whitelist
     */
    public ModelMetadata getModelMetadata(String modelId) {
        if (!allowedModels.containsKey(modelId)) {
            throw new InvalidModelException(modelId, "Model not found in registry");
        }
        return allowedModels.get(modelId);
    }
    
    /**
     * Gets all enabled models.
     * 
     * @return list of enabled model metadata
     */
    public List<ModelMetadata> getEnabledModels() {
        return allowedModels.values().stream()
                .filter(m -> Boolean.TRUE.equals(m.getEnabled()))
                .sorted(Comparator.comparing(ModelMetadata::getCategory)
                        .thenComparing(ModelMetadata::getDisplayName))
                .collect(Collectors.toList());
    }
    
    /**
     * Gets models available for a specific user tier.
     * 
     * @param userTier the user's subscription tier
     * @return list of models available to this tier
     */
    public List<ModelMetadata> getModelsForTier(String userTier) {
        // Tier hierarchy: FREE < BASIC < PREMIUM
        Set<String> allowedTiers = new HashSet<>();
        allowedTiers.add(userTier);
        
        if ("BASIC".equals(userTier) || "PREMIUM".equals(userTier)) {
            allowedTiers.add("FREE");
        }
        if ("PREMIUM".equals(userTier)) {
            allowedTiers.add("BASIC");
        }
        
        return allowedModels.values().stream()
                .filter(m -> Boolean.TRUE.equals(m.getEnabled()))
                .filter(m -> allowedTiers.contains(m.getRequiredTier()))
                .sorted(Comparator.comparing(ModelMetadata::getCategory)
                        .thenComparing(ModelMetadata::getDisplayName))
                .collect(Collectors.toList());
    }
    
    /**
     * Checks if a model is available for a specific tier.
     * 
     * @param modelId the model to check
     * @param userTier the user's tier
     * @return true if model is available for this tier
     */
    public boolean isModelAvailableForTier(String modelId, String userTier) {
        if (!allowedModels.containsKey(modelId)) {
            return false;
        }
        
        ModelMetadata metadata = allowedModels.get(modelId);
        if (!Boolean.TRUE.equals(metadata.getEnabled())) {
            return false;
        }
        
        String requiredTier = metadata.getRequiredTier();
        
        // Simple tier check (can be enhanced with enum or hierarchy)
        if ("FREE".equals(requiredTier)) {
            return true; // All tiers can access FREE models
        }
        if ("BASIC".equals(requiredTier)) {
            return "BASIC".equals(userTier) || "PREMIUM".equals(userTier);
        }
        if ("PREMIUM".equals(requiredTier)) {
            return "PREMIUM".equals(userTier);
        }
        
        return false;
    }
    
    /**
     * Gets the default model ID.
     * 
     * @return the default model ID
     */
    public String getDefaultModel() {
        return defaultModel;
    }
    
    /**
     * Validates if a tier is valid.
     * 
     * @param tier the tier to validate
     * @return true if tier is valid
     */
    public boolean isValidTier(String tier) {
        return tier != null && (tier.equals("FREE") || tier.equals("BASIC") || tier.equals("PREMIUM"));
    }
}
