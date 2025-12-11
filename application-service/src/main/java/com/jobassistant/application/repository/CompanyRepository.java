package com.jobassistant.application.repository;

import com.jobassistant.application.entity.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    
    Page<Company> findByUserId(Long userId, Pageable pageable);
    
    Optional<Company> findByIdAndUserId(Long id, Long userId);
    
    @Query("SELECT c FROM Company c WHERE c.userId = :userId AND LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Company> searchByName(@Param("userId") Long userId, 
                                @Param("search") String search, 
                                Pageable pageable);
    
    Long countByUserId(Long userId);
    
    boolean existsByIdAndUserId(Long id, Long userId);
}
