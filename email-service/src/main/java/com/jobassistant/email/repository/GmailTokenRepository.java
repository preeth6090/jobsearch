package com.jobassistant.email.repository;

import com.jobassistant.email.entity.GmailToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * GmailToken repository for OAuth token management
 */
@Repository
public interface GmailTokenRepository extends JpaRepository<GmailToken, Long> {
    
    /**
     * Find Gmail token by user ID
     */
    Optional<GmailToken> findByUserId(Long userId);
    
    /**
     * Find Gmail token by email address
     */
    Optional<GmailToken> findByEmailAddress(String emailAddress);
    
    /**
     * Check if user already has a Gmail token
     */
    boolean existsByUserId(Long userId);
    
    /**
     * Find active Gmail token by user ID
     */
    Optional<GmailToken> findByUserIdAndIsActive(Long userId, Boolean isActive);
    
    /**
     * Delete Gmail token by user ID
     */
    void deleteByUserId(Long userId);
}
