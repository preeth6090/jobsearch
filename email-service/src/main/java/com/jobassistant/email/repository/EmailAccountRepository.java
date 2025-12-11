package com.jobassistant.email.repository;

import com.jobassistant.email.entity.EmailAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Email Account repository
 */
@Repository
public interface EmailAccountRepository extends JpaRepository<EmailAccount, Long> {
    
    /**
     * Find all email accounts for a user
     */
    List<EmailAccount> findByUserId(Long userId);
    
    /**
     * Find active email accounts for a user
     */
    List<EmailAccount> findByUserIdAndIsActive(Long userId, Boolean isActive);
    
    /**
     * Find email account by user and provider
     */
    List<EmailAccount> findByUserIdAndProvider(Long userId, String provider);
    
    /**
     * Find all active email accounts (for scheduled sync)
     */
    List<EmailAccount> findByIsActive(Boolean isActive);
    
    /**
     * Find email account by user and email address
     */
    Optional<EmailAccount> findByUserIdAndEmailAddress(Long userId, String emailAddress);
    
    /**
     * Check if email account exists
     */
    boolean existsByUserIdAndEmailAddress(Long userId, String emailAddress);
}
