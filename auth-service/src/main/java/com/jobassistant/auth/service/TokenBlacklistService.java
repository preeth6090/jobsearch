package com.jobassistant.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * Service to handle token blacklisting
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TokenBlacklistService {

    private final RedisTemplate<String, String> redisTemplate;

    /**
     * Blacklist a token
     *
     * @param token      the JWT token
     * @param expirationMs the expiration time in milliseconds
     */
    public void blacklistToken(String token, long expirationMs) {
        String key = "blacklist:" + token;
        redisTemplate.opsForValue().set(key, "true", expirationMs, TimeUnit.MILLISECONDS);
        log.debug("Token blacklisted: {}", token);
    }

    /**
     * Check if a token is blacklisted
     *
     * @param token the JWT token
     * @return true if the token is blacklisted, false otherwise
     */
    public boolean isTokenBlacklisted(String token) {
        String key = "blacklist:" + token;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }
}
