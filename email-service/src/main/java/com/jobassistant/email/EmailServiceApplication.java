package com.jobassistant.email;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Email Integration Service Application
 * Handles Gmail integration, email sync, and AI-powered email processing
 */
@SpringBootApplication
@EnableScheduling
@ComponentScan(basePackages = {"com.jobassistant.email", "com.jobassistant.common"})
@Import(EmailSecurityConfig.class)
public class EmailServiceApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(EmailServiceApplication.class, args);
    }

    @org.springframework.context.annotation.Bean
    public com.fasterxml.jackson.databind.Module javaTimeModule() {
        return new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule();
    }
}
