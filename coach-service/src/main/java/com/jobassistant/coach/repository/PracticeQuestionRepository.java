package com.jobassistant.coach.repository;

import com.jobassistant.coach.entity.PracticeQuestion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PracticeQuestionRepository extends JpaRepository<PracticeQuestion, Long> {
    
    /**
     * Find all questions for a session
     */
    List<PracticeQuestion> findBySessionId(Long sessionId);
    
    /**
     * Find all questions for a session ordered by asked time
     */
    List<PracticeQuestion> findBySessionIdOrderByAskedAtAsc(Long sessionId);
    
    /**
     * Find all questions for a session (paginated)
     */
    Page<PracticeQuestion> findBySessionId(Long sessionId, Pageable pageable);
    
    /**
     * Find unanswered questions for a session
     */
    List<PracticeQuestion> findBySessionIdAndAnsweredAtIsNull(Long sessionId);
    
    /**
     * Find question by ID for a specific session (for security)
     */
    Optional<PracticeQuestion> findByIdAndSessionId(Long id, Long sessionId);
    
    /**
     * Count questions for a session
     */
    long countBySessionId(Long sessionId);
    
    /**
     * Count answered questions for a session
     */
    long countBySessionIdAndAnsweredAtIsNotNull(Long sessionId);
    
    /**
     * Get average score for a session
     */
    @Query("SELECT AVG(pq.score) FROM PracticeQuestion pq WHERE pq.session.id = :sessionId AND pq.score IS NOT NULL")
    Double getAverageScoreBySessionId(@Param("sessionId") Long sessionId);
}
