package com.jobassistant.ai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.ComponentScan;

/**
 * AI Orchestration Service Application
 * Handles all AI-related operations using Google Gemini API
 */
@SpringBootApplication
@EnableCaching
@ComponentScan(basePackages = {"com.jobassistant.ai", "com.jobassistant.common"})
public class AiServiceApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(AiServiceApplication.class, args);
    }
}
