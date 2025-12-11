package com.jobassistant.application.repository;

import com.jobassistant.application.entity.Interaction;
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
public interface InteractionRepository extends JpaRepository<Interaction, Long> {
    
    Page<Interaction> findByUserId(Long userId, Pageable pageable);
    
    Optional<Interaction> findByIdAndUserId(Long id, Long userId);
    
    Page<Interaction> findByUserIdAndApplicationId(Long userId, Long applicationId, Pageable pageable);
    
    Page<Interaction> findByUserIdAndInteractionType(Long userId, String interactionType, Pageable pageable);
    
    @Query("SELECT i FROM Interaction i WHERE i.userId = :userId AND i.occurredAt BETWEEN :startDate AND :endDate ORDER BY i.occurredAt DESC")
    List<Interaction> findRecentInteractions(@Param("userId") Long userId, 
                                              @Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
    
    Long countByUserId(Long userId);
    
    Long countByUserIdAndApplicationId(Long userId, Long applicationId);
    
    boolean existsByIdAndUserId(Long id, Long userId);
}
