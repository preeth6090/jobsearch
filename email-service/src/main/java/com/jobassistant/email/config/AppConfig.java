package com.jobassistant.email.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

/**
 * Application configuration
 */
@Configuration
public class AppConfig {
    
    @Value("${encryption.secret-key:changeme_encryption_key_32_chars}")
    private String encryptionKey;
    
    /**
     * WebClient builder for HTTP requests
     */
    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
    
    /**
     * Encryption secret key for OAuth tokens
     */
    @Bean
    public SecretKey encryptionSecretKey() {
        // Use first 32 bytes of the key for AES-256
        byte[] keyBytes = encryptionKey.getBytes();
        byte[] key = new byte[32];
        System.arraycopy(keyBytes, 0, key, 0, Math.min(keyBytes.length, 32));
        return new SecretKeySpec(key, "AES");
    }
    
    /**
     * Object mapper for JSON processing
     */
    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper();
    }
}
