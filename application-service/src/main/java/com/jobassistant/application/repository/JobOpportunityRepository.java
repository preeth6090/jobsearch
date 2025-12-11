package com.jobassistant.application.repository;

import com.jobassistant.application.entity.JobOpportunity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JobOpportunityRepository extends JpaRepository<JobOpportunity, Long> {
    
    Page<JobOpportunity> findByUserId(Long userId, Pageable pageable);
    
    Optional<JobOpportunity> findByIdAndUserId(Long id, Long userId);
    
    Page<JobOpportunity> findByUserIdAndCompanyId(Long userId, Long companyId, Pageable pageable);
    
    @Query("SELECT j FROM JobOpportunity j WHERE j.userId = :userId AND " +
           "(LOWER(j.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(j.location) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<JobOpportunity> searchJobs(@Param("userId") Long userId, 
                                      @Param("search") String search, 
                                      Pageable pageable);
    
    @Query("SELECT j FROM JobOpportunity j WHERE j.userId = :userId AND j.matchScore IS NOT NULL " +
           "ORDER BY j.matchScore DESC")
    Page<JobOpportunity> findTopMatches(@Param("userId") Long userId, Pageable pageable);
    
    Long countByUserId(Long userId);
    
    Long countByUserIdAndCompanyId(Long userId, Long companyId);
    
    boolean existsByIdAndUserId(Long id, Long userId);
}
