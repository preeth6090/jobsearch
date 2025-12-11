package com.jobassistant.ai.groq.service;

import com.jobassistant.ai.groq.config.ModelMetadata;
import com.jobassistant.ai.groq.exception.QuotaExceededException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Service for tracking and enforcing per-model quotas (hourly/daily limits).
 */
@Service
@Slf4j
public class QuotaTracker {
    
    private final ModelRegistry modelRegistry;
    
    // Model -> Hour -> Count
    private final Map<String, Map<String, AtomicInteger>> hourlyUsage = new ConcurrentHashMap<>();
    
    // Model -> Day -> Count
    private final Map<String, Map<String, AtomicInteger>> dailyUsage = new ConcurrentHashMap<>();
    
    public QuotaTracker(ModelRegistry modelRegistry) {
        this.modelRegistry = modelRegistry;
    }
    
    /**
     * Checks if the model has available quota and increments usage.
     * 
     * @param modelId the model being used
     * @throws QuotaExceededException if quota is exceeded
     */
    public synchronized void checkAndIncrementQuota(String modelId) {
        ModelMetadata metadata = modelRegistry.getModelMetadata(modelId);
        
        String currentHour = getCurrentHourKey();
        String currentDay = getCurrentDayKey();
        
        // Check hourly quota
        if (metadata.getHourlyQuotaLimit() != null) {
            int hourlyCount = getHourlyCount(modelId, currentHour);
            if (hourlyCount >= metadata.getHourlyQuotaLimit()) {
                log.warn("Hourly quota exceeded for model {}: {}/{}", 
                        modelId, hourlyCount, metadata.getHourlyQuotaLimit());
                throw new QuotaExceededException(modelId, "hourly", metadata.getHourlyQuotaLimit());
            }
        }
        
        // Check daily quota
        if (metadata.getDailyQuotaLimit() != null) {
            int dailyCount = getDailyCount(modelId, currentDay);
            if (dailyCount >= metadata.getDailyQuotaLimit()) {
                log.warn("Daily quota exceeded for model {}: {}/{}", 
                        modelId, dailyCount, metadata.getDailyQuotaLimit());
                throw new QuotaExceededException(modelId, "daily", metadata.getDailyQuotaLimit());
            }
        }
        
        // Increment counters
        incrementHourlyUsage(modelId, currentHour);
        incrementDailyUsage(modelId, currentDay);
        
        log.debug("Quota check passed for model {}: hourly={}, daily={}", 
                modelId, getHourlyCount(modelId, currentHour), getDailyCount(modelId, currentDay));
    }
    
    /**
     * Gets the current usage count for a model.
     * 
     * @param modelId the model ID
     * @return usage statistics
     */
    public QuotaUsage getUsage(String modelId) {
        String currentHour = getCurrentHourKey();
        String currentDay = getCurrentDayKey();
        
        ModelMetadata metadata = modelRegistry.getModelMetadata(modelId);
        
        return QuotaUsage.builder()
                .modelId(modelId)
                .hourlyUsed(getHourlyCount(modelId, currentHour))
                .hourlyLimit(metadata.getHourlyQuotaLimit())
                .dailyUsed(getDailyCount(modelId, currentDay))
                .dailyLimit(metadata.getDailyQuotaLimit())
                .build();
    }
    
    /**
     * Resets old usage data (cleanup).
     */
    public void cleanupOldData() {
        String currentHour = getCurrentHourKey();
        String currentDay = getCurrentDayKey();
        
        // Clean hourly data older than 2 hours
        hourlyUsage.values().forEach(hourMap -> 
            hourMap.keySet().removeIf(hour -> !hour.equals(currentHour) && 
                    !hour.equals(getPreviousHourKey())));
        
        // Clean daily data older than 2 days
        dailyUsage.values().forEach(dayMap -> 
            dayMap.keySet().removeIf(day -> !day.equals(currentDay) && 
                    !day.equals(getPreviousDayKey())));
        
        log.debug("Cleaned up old quota data");
    }
    
    private int getHourlyCount(String modelId, String hourKey) {
        return hourlyUsage
                .computeIfAbsent(modelId, k -> new ConcurrentHashMap<>())
                .computeIfAbsent(hourKey, k -> new AtomicInteger(0))
                .get();
    }
    
    private int getDailyCount(String modelId, String dayKey) {
        return dailyUsage
                .computeIfAbsent(modelId, k -> new ConcurrentHashMap<>())
                .computeIfAbsent(dayKey, k -> new AtomicInteger(0))
                .get();
    }
    
    private void incrementHourlyUsage(String modelId, String hourKey) {
        hourlyUsage
                .computeIfAbsent(modelId, k -> new ConcurrentHashMap<>())
                .computeIfAbsent(hourKey, k -> new AtomicInteger(0))
                .incrementAndGet();
    }
    
    private void incrementDailyUsage(String modelId, String dayKey) {
        dailyUsage
                .computeIfAbsent(modelId, k -> new ConcurrentHashMap<>())
                .computeIfAbsent(dayKey, k -> new AtomicInteger(0))
                .incrementAndGet();
    }
    
    private String getCurrentHourKey() {
        LocalDateTime now = LocalDateTime.now();
        return String.format("%04d-%02d-%02d-%02d", 
                now.getYear(), now.getMonthValue(), now.getDayOfMonth(), now.getHour());
    }
    
    private String getCurrentDayKey() {
        LocalDateTime now = LocalDateTime.now();
        return String.format("%04d-%02d-%02d", 
                now.getYear(), now.getMonthValue(), now.getDayOfMonth());
    }
    
    private String getPreviousHourKey() {
        LocalDateTime prev = LocalDateTime.now().minusHours(1);
        return String.format("%04d-%02d-%02d-%02d", 
                prev.getYear(), prev.getMonthValue(), prev.getDayOfMonth(), prev.getHour());
    }
    
    private String getPreviousDayKey() {
        LocalDateTime prev = LocalDateTime.now().minusDays(1);
        return String.format("%04d-%02d-%02d", 
                prev.getYear(), prev.getMonthValue(), prev.getDayOfMonth());
    }
    
    @lombok.Data
    @lombok.Builder
    public static class QuotaUsage {
        private String modelId;
        private Integer hourlyUsed;
        private Integer hourlyLimit;
        private Integer dailyUsed;
        private Integer dailyLimit;
    }
}
