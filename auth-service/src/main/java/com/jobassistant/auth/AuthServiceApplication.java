package com.jobassistant.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

/**
 * Auth Service Application
 * Handles user authentication, registration, and JWT token management
 */
@SpringBootApplication
@ComponentScan(basePackages = {"com.jobassistant.auth", "com.jobassistant.common"})
public class AuthServiceApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
