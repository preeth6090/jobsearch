package com.jobassistant.ai.groq.controller;

import com.jobassistant.ai.groq.config.ModelMetadata;
import com.jobassistant.ai.groq.service.ModelRegistry;
import com.jobassistant.ai.groq.service.QuotaTracker;
import com.jobassistant.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for GROQ model management.
 * Provides endpoints for listing available models, getting model metadata,
 * and checking quota usage.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/ai/models")
@Tag(name = "AI Models", description = "GROQ model management and metadata")
public class ModelController {
    
    private final ModelRegistry modelRegistry;
    private final QuotaTracker quotaTracker;
    
    public ModelController(ModelRegistry modelRegistry, QuotaTracker quotaTracker) {
        this.modelRegistry = modelRegistry;
        this.quotaTracker = quotaTracker;
    }
    
    /**
     * Get all enabled models.
     * Used by frontend to populate model selection dropdown.
     * 
     * @return list of enabled models with metadata
     */
    @GetMapping
    @Operation(summary = "List all enabled models", 
               description = "Returns all enabled GROQ models with their metadata including cost, latency, and limits")
    public ResponseEntity<ApiResponse<List<ModelMetadata>>> getEnabledModels() {
        log.info("Fetching all enabled models");
        List<ModelMetadata> models = modelRegistry.getEnabledModels();
        log.info("Found {} enabled models", models.size());
        return ResponseEntity.ok(ApiResponse.success(models));
    }
    
    /**
     * Get models available for a specific user tier.
     * 
     * @param tier user's subscription tier (FREE, BASIC, PREMIUM)
     * @return list of models available for this tier
     */
    @GetMapping("/tier/{tier}")
    @Operation(summary = "List models for user tier", 
               description = "Returns models available for a specific subscription tier")
    public ResponseEntity<ApiResponse<List<ModelMetadata>>> getModelsForTier(
            @Parameter(description = "User tier: FREE, BASIC, or PREMIUM")
            @PathVariable String tier) {
        
        log.info("Fetching models for tier: {}", tier);
        
        if (!modelRegistry.isValidTier(tier)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("INVALID_TIER", 
                            "Invalid tier. Must be FREE, BASIC, or PREMIUM"));
        }
        
        List<ModelMetadata> models = modelRegistry.getModelsForTier(tier);
        log.info("Found {} models for tier {}", models.size(), tier);
        return ResponseEntity.ok(ApiResponse.success(models));
    }
    
    /**
     * Get metadata for a specific model.
     * 
     * @param modelId the model ID
     * @return model metadata
     */
    @GetMapping("/{modelId}")
    @Operation(summary = "Get model metadata", 
               description = "Returns detailed metadata for a specific model")
    public ResponseEntity<ApiResponse<ModelMetadata>> getModelMetadata(
            @Parameter(description = "Model ID (e.g., llama3-70b-8192)")
            @PathVariable String modelId) {
        
        log.info("Fetching metadata for model: {}", modelId);
        
        try {
            ModelMetadata metadata = modelRegistry.getModelMetadata(modelId);
            return ResponseEntity.ok(ApiResponse.success(metadata));
        } catch (Exception e) {
            log.error("Failed to get metadata for model {}", modelId, e);
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("MODEL_NOT_FOUND", e.getMessage()));
        }
    }
    
    /**
     * Get quota usage for a specific model.
     * 
     * @param modelId the model ID
     * @return quota usage statistics
     */
    @GetMapping("/{modelId}/quota")
    @Operation(summary = "Get model quota usage", 
               description = "Returns current quota usage (hourly/daily) for a specific model")
    public ResponseEntity<ApiResponse<QuotaTracker.QuotaUsage>> getQuotaUsage(
            @Parameter(description = "Model ID")
            @PathVariable String modelId) {
        
        log.info("Fetching quota usage for model: {}", modelId);
        
        try {
            QuotaTracker.QuotaUsage usage = quotaTracker.getUsage(modelId);
            return ResponseEntity.ok(ApiResponse.success(usage));
        } catch (Exception e) {
            log.error("Failed to get quota for model {}", modelId, e);
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("QUOTA_ERROR", e.getMessage()));
        }
    }
    
    /**
     * Get the default model.
     * 
     * @return default model ID
     */
    @GetMapping("/default")
    @Operation(summary = "Get default model", 
               description = "Returns the ID of the default model used when no model is specified")
    public ResponseEntity<ApiResponse<String>> getDefaultModel() {
        String defaultModel = modelRegistry.getDefaultModel();
        log.info("Default model: {}", defaultModel);
        return ResponseEntity.ok(ApiResponse.success(defaultModel));
    }
}
