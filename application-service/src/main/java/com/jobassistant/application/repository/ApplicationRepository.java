package com.jobassistant.application.repository;

import com.jobassistant.application.entity.Application;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    
    Page<Application> findByUserId(Long userId, Pageable pageable);
    
    Optional<Application> findByIdAndUserId(Long id, Long userId);
    
    Page<Application> findByUserIdAndStatus(Long userId, String status, Pageable pageable);
    
    Page<Application> findByUserIdAndJobOpportunityId(Long userId, Long jobOpportunityId, Pageable pageable);
    
    Page<Application> findByUserIdAndCompanyId(Long userId, Long companyId, Pageable pageable);
    
    @Query("SELECT a FROM Application a WHERE a.userId = :userId AND a.appliedDate BETWEEN :startDate AND :endDate ORDER BY a.appliedDate DESC")
    List<Application> findByDateRange(@Param("userId") Long userId, 
                                       @Param("startDate") LocalDate startDate, 
                                       @Param("endDate") LocalDate endDate);
    
    Long countByUserId(Long userId);
    
    Long countByUserIdAndJobOpportunityId(Long userId, Long jobOpportunityId);
    
    Long countByUserIdAndStatus(Long userId, String status);
    
    Long countByUserIdAndStatusNotIn(Long userId, List<String> statuses);
    
    Long countByUserIdAndStatusIn(Long userId, List<String> statuses);
    
    List<Application> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
    
    @Query("SELECT COUNT(a) FROM Application a WHERE a.userId = :userId AND a.appliedDate = :date")
    int countByUserIdAndAppliedDate(@Param("userId") Long userId, @Param("date") LocalDate date);
    
    boolean existsByIdAndUserId(Long id, Long userId);
}
