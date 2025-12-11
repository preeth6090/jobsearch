package com.jobassistant.coach.repository;

import com.jobassistant.coach.entity.PracticeSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PracticeSessionRepository extends JpaRepository<PracticeSession, Long> {
    
    /**
     * Find all sessions for a specific user
     */
    Page<PracticeSession> findByUserId(Long userId, Pageable pageable);
    
    /**
     * Find session by ID and user ID (for security)
     */
    Optional<PracticeSession> findByIdAndUserId(Long id, Long userId);
    
    /**
     * Count sessions for a user
     */
    long countByUserId(Long userId);
    
    /**
     * Find all sessions for a user ordered by completion date (most recent first)
     */
    List<PracticeSession> findByUserIdOrderByCompletedAtDesc(Long userId);
    
    /**
     * Find sessions for a user and topic ordered by completion date
     */
    List<PracticeSession> findByUserIdAndTopicOrderByCompletedAtDesc(Long userId, String topic);
    
    /**
     * Find sessions for a user completed after a specific date
     */
    List<PracticeSession> findByUserIdAndCompletedAtAfterOrderByCompletedAtDesc(Long userId, LocalDateTime after);
    
    /**
     * Count completed sessions for a user
     */
    long countByUserIdAndCompletedAtIsNotNull(Long userId);
    
    /**
     * Delete session by ID and user ID (for security)
     */
    void deleteByIdAndUserId(Long id, Long userId);
}
