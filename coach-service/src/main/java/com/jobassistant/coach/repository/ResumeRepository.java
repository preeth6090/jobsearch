package com.jobassistant.coach.repository;

import com.jobassistant.coach.entity.Resume;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    
    /**
     * Find all resumes for a specific user
     */
    Page<Resume> findByUserId(Long userId, Pageable pageable);
    
    /**
     * Find all resumes for a specific user
     */
    List<Resume> findByUserId(Long userId);
    
    /**
     * Find primary resume for a user
     */
    Optional<Resume> findByUserIdAndIsPrimaryTrue(Long userId);
    
    /**
     * Find resume by ID and user ID (for security)
     */
    Optional<Resume> findByIdAndUserId(Long id, Long userId);
    
    /**
     * Count resumes for a user
     */
    long countByUserId(Long userId);
    
    /**
     * Set all resumes for a user as non-primary
     */
    @Modifying
    @Query("UPDATE Resume r SET r.isPrimary = false WHERE r.userId = :userId")
    void unsetAllPrimaryResumes(@Param("userId") Long userId);
    
    /**
     * Delete resume by ID and user ID (for security)
     */
    void deleteByIdAndUserId(Long id, Long userId);
}
