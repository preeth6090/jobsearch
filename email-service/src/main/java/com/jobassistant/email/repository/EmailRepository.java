package com.jobassistant.email.repository;

import com.jobassistant.email.entity.Email;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Email repository
 */
@Repository
public interface EmailRepository extends JpaRepository<Email, Long> {
    
    /**
     * Find email by message ID
     */
    Optional<Email> findByMessageId(String messageId);
    
    /**
     * Check if email exists by message ID
     */
    boolean existsByMessageId(String messageId);
    
    /**
     * Find emails for a user with pagination
     */
    Page<Email> findByUserId(Long userId, Pageable pageable);
    
    /**
     * Find job-related emails for a user
     */
    Page<Email> findByUserIdAndIsJobRelated(Long userId, Boolean isJobRelated, Pageable pageable);
    
    /**
     * Find emails by category
     */
    Page<Email> findByUserIdAndCategory(Long userId, String category, Pageable pageable);
    
    /**
     * Find unprocessed emails for a user
     */
    List<Email> findByUserIdAndIsProcessed(Long userId, Boolean isProcessed);
    
    /**
     * Find emails received after a certain date
     */
    List<Email> findByEmailAccountIdAndReceivedAtAfter(Long emailAccountId, LocalDateTime afterDate);
    
    /**
     * Count job-related emails for a user
     */
    long countByUserIdAndIsJobRelated(Long userId, Boolean isJobRelated);
}
