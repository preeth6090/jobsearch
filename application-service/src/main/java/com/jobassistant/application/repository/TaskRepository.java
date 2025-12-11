package com.jobassistant.application.repository;

import com.jobassistant.application.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    
    // Find by user
    Page<Task> findByUserId(Long userId, Pageable pageable);
    
    Optional<Task> findByIdAndUserId(Long id, Long userId);
    
    // Find by application
    Page<Task> findByApplicationIdAndUserId(Long applicationId, Long userId, Pageable pageable);
    
    // Find by completion status
    Page<Task> findByUserIdAndIsCompleted(Long userId, Boolean isCompleted, Pageable pageable);
    
    // Find by priority
    Page<Task> findByUserIdAndPriority(Long userId, String priority, Pageable pageable);
    
    // Find overdue tasks (not completed and due date is in the past)
    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate < :currentDate")
    Page<Task> findOverdueTasks(@Param("userId") Long userId, @Param("currentDate") LocalDate currentDate, Pageable pageable);
    
    // Find upcoming tasks (not completed and due date is in the future)
    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate >= :currentDate ORDER BY t.dueDate ASC")
    Page<Task> findUpcomingTasks(@Param("userId") Long userId, @Param("currentDate") LocalDate currentDate, Pageable pageable);
    
    // Find tasks due today
    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate = :today")
    Page<Task> findTasksDueToday(@Param("userId") Long userId, @Param("today") LocalDate today, Pageable pageable);
    
    // Find tasks due within a date range
    @Query("SELECT t FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate BETWEEN :startDate AND :endDate ORDER BY t.dueDate ASC")
    Page<Task> findTasksDueInRange(@Param("userId") Long userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate, Pageable pageable);
    
    // Count statistics
    long countByUserIdAndIsCompleted(Long userId, Boolean isCompleted);
    
    long countByUserIdAndPriority(Long userId, String priority);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate < :currentDate")
    long countOverdueTasks(@Param("userId") Long userId, @Param("currentDate") LocalDate currentDate);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.userId = :userId AND t.isCompleted = false AND t.dueDate = :today")
    long countTasksDueToday(@Param("userId") Long userId, @Param("today") LocalDate today);
    
    int countByUserIdAndDueDateAndIsCompleted(Long userId, LocalDate dueDate, Boolean isCompleted);
    
    List<Task> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Count tasks by application
    long countByApplicationIdAndUserId(Long applicationId, Long userId);
    
    long countByApplicationIdAndUserIdAndIsCompleted(Long applicationId, Long userId, Boolean isCompleted);
    
    // Statistics by priority
    @Query("SELECT t.priority as priority, COUNT(t) as count FROM Task t WHERE t.userId = :userId AND t.isCompleted = false GROUP BY t.priority")
    List<Map<String, Object>> countTasksByPriority(@Param("userId") Long userId);
    
    // Delete by user and application
    void deleteByIdAndUserId(Long id, Long userId);
}
