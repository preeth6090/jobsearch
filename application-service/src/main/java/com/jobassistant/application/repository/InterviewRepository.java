package com.jobassistant.application.repository;

import com.jobassistant.application.entity.Interview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    
    Page<Interview> findByUserId(Long userId, Pageable pageable);
    
    Optional<Interview> findByIdAndUserId(Long id, Long userId);
    
    Page<Interview> findByUserIdAndApplicationId(Long userId, Long applicationId, Pageable pageable);
    
    Page<Interview> findByUserIdAndStatus(Long userId, String status, Pageable pageable);
    
    @Query("SELECT i FROM Interview i WHERE i.userId = :userId AND i.scheduledAt BETWEEN :startDate AND :endDate ORDER BY i.scheduledAt ASC")
    List<Interview> findByScheduledDateRange(@Param("userId") Long userId, 
                                              @Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT i FROM Interview i WHERE i.userId = :userId AND i.scheduledAt >= :fromDate AND i.status = 'scheduled' ORDER BY i.scheduledAt ASC")
    List<Interview> findUpcomingInterviews(@Param("userId") Long userId, 
                                             @Param("fromDate") LocalDateTime fromDate);
    
    Long countByUserId(Long userId);
    
    Long countByUserIdAndApplicationId(Long userId, Long applicationId);
    
    Long countByUserIdAndStatus(Long userId, String status);
    
    @Query("SELECT COUNT(i) FROM Interview i WHERE i.userId = :userId AND i.scheduledAt > :scheduledDate")
    int countByUserIdAndScheduledDateAfter(@Param("userId") Long userId, @Param("scheduledDate") LocalDateTime scheduledDate);
    
    List<Interview> findTop5ByUserIdOrderByScheduledAtDesc(Long userId);
    
    boolean existsByIdAndUserId(Long id, Long userId);
}
