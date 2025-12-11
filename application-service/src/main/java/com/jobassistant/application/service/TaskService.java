package com.jobassistant.application.service;

import com.jobassistant.application.dto.*;
import com.jobassistant.application.entity.Application;
import com.jobassistant.application.entity.Task;
import com.jobassistant.application.repository.ApplicationRepository;
import com.jobassistant.application.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {
    
    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;
    
    @Transactional
    public TaskDTO createTask(Long userId, TaskCreateDTO createDTO) {
        log.info("Creating task for user: {}", userId);
        
        // Validate application belongs to user if provided
        if (createDTO.getApplicationId() != null) {
            applicationRepository.findByIdAndUserId(createDTO.getApplicationId(), userId)
                    .orElseThrow(() -> new RuntimeException("Application not found or access denied"));
        }
        
        Task task = new Task();
        task.setUserId(userId);
        task.setApplicationId(createDTO.getApplicationId());
        task.setTitle(createDTO.getTitle());
        task.setDescription(createDTO.getDescription());
        task.setTaskType(createDTO.getTaskType());
        task.setPriority(createDTO.getPriority() != null ? createDTO.getPriority() : "medium");
        task.setDueDate(createDTO.getDueDate());
        task.setIsCompleted(false);
        
        Task saved = taskRepository.save(task);
        log.info("Task created with ID: {}", saved.getId());
        
        return mapToDTO(saved);
    }
    
    @Transactional(readOnly = true)
    public TaskDTO getTaskById(Long userId, Long taskId) {
        log.info("Fetching task: {} for user: {}", taskId, userId);
        
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new RuntimeException("Task not found or access denied"));
        
        return mapToDTO(task);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getAllTasks(Long userId, Pageable pageable) {
        log.info("Fetching all tasks for user: {}", userId);
        
        return taskRepository.findByUserId(userId, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksByApplication(Long userId, Long applicationId, Pageable pageable) {
        log.info("Fetching tasks for application: {} and user: {}", applicationId, userId);
        
        // Verify application belongs to user
        applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new RuntimeException("Application not found or access denied"));
        
        return taskRepository.findByApplicationIdAndUserId(applicationId, userId, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksByStatus(Long userId, Boolean isCompleted, Pageable pageable) {
        log.info("Fetching tasks by status - completed: {} for user: {}", isCompleted, userId);
        
        return taskRepository.findByUserIdAndIsCompleted(userId, isCompleted, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksByPriority(Long userId, String priority, Pageable pageable) {
        log.info("Fetching tasks by priority: {} for user: {}", priority, userId);
        
        return taskRepository.findByUserIdAndPriority(userId, priority, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getOverdueTasks(Long userId, Pageable pageable) {
        log.info("Fetching overdue tasks for user: {}", userId);
        
        LocalDate currentDate = LocalDate.now();
        return taskRepository.findOverdueTasks(userId, currentDate, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getUpcomingTasks(Long userId, Pageable pageable) {
        log.info("Fetching upcoming tasks for user: {}", userId);
        
        LocalDate currentDate = LocalDate.now();
        return taskRepository.findUpcomingTasks(userId, currentDate, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksDueToday(Long userId, Pageable pageable) {
        log.info("Fetching tasks due today for user: {}", userId);
        
        LocalDate today = LocalDate.now();
        return taskRepository.findTasksDueToday(userId, today, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional(readOnly = true)
    public Page<TaskDTO> getTasksDueInRange(Long userId, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        log.info("Fetching tasks due between {} and {} for user: {}", startDate, endDate, userId);
        
        return taskRepository.findTasksDueInRange(userId, startDate, endDate, pageable)
                .map(this::mapToDTO);
    }
    
    @Transactional
    public TaskDTO updateTask(Long userId, Long taskId, TaskUpdateDTO updateDTO) {
        log.info("Updating task: {} for user: {}", taskId, userId);
        
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new RuntimeException("Task not found or access denied"));
        
        // Validate application if being updated
        if (updateDTO.getApplicationId() != null) {
            applicationRepository.findByIdAndUserId(updateDTO.getApplicationId(), userId)
                    .orElseThrow(() -> new RuntimeException("Application not found or access denied"));
            task.setApplicationId(updateDTO.getApplicationId());
        }
        
        if (updateDTO.getTitle() != null) {
            task.setTitle(updateDTO.getTitle());
        }
        if (updateDTO.getDescription() != null) {
            task.setDescription(updateDTO.getDescription());
        }
        if (updateDTO.getTaskType() != null) {
            task.setTaskType(updateDTO.getTaskType());
        }
        if (updateDTO.getPriority() != null) {
            task.setPriority(updateDTO.getPriority());
        }
        if (updateDTO.getDueDate() != null) {
            task.setDueDate(updateDTO.getDueDate());
        }
        if (updateDTO.getIsCompleted() != null) {
            task.setIsCompleted(updateDTO.getIsCompleted());
            if (updateDTO.getIsCompleted() && task.getCompletedAt() == null) {
                task.setCompletedAt(LocalDateTime.now());
            } else if (!updateDTO.getIsCompleted()) {
                task.setCompletedAt(null);
            }
        }
        
        Task updated = taskRepository.save(task);
        log.info("Task updated: {}", taskId);
        
        return mapToDTO(updated);
    }
    
    @Transactional
    public TaskDTO toggleTaskCompletion(Long userId, Long taskId) {
        log.info("Toggling completion status for task: {} and user: {}", taskId, userId);
        
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new RuntimeException("Task not found or access denied"));
        
        task.setIsCompleted(!task.getIsCompleted());
        if (task.getIsCompleted()) {
            task.setCompletedAt(LocalDateTime.now());
        } else {
            task.setCompletedAt(null);
        }
        
        Task updated = taskRepository.save(task);
        log.info("Task completion toggled: {} - completed: {}", taskId, updated.getIsCompleted());
        
        return mapToDTO(updated);
    }
    
    @Transactional
    public void deleteTask(Long userId, Long taskId) {
        log.info("Deleting task: {} for user: {}", taskId, userId);
        
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new RuntimeException("Task not found or access denied"));
        
        taskRepository.delete(task);
        log.info("Task deleted: {}", taskId);
    }
    
    @Transactional(readOnly = true)
    public TaskStatisticsDTO getTaskStatistics(Long userId) {
        log.info("Calculating task statistics for user: {}", userId);
        
        LocalDate today = LocalDate.now();
        
        Long totalTasks = taskRepository.countByUserIdAndIsCompleted(userId, true) + 
                         taskRepository.countByUserIdAndIsCompleted(userId, false);
        Long completedTasks = taskRepository.countByUserIdAndIsCompleted(userId, true);
        Long pendingTasks = taskRepository.countByUserIdAndIsCompleted(userId, false);
        Long overdueTasks = taskRepository.countOverdueTasks(userId, today);
        Long tasksDueToday = taskRepository.countTasksDueToday(userId, today);
        Long highPriorityTasks = taskRepository.countByUserIdAndPriority(userId, "high");
        Long mediumPriorityTasks = taskRepository.countByUserIdAndPriority(userId, "medium");
        Long lowPriorityTasks = taskRepository.countByUserIdAndPriority(userId, "low");
        
        Map<String, Long> tasksByPriority = new HashMap<>();
        tasksByPriority.put("high", highPriorityTasks);
        tasksByPriority.put("medium", mediumPriorityTasks);
        tasksByPriority.put("low", lowPriorityTasks);
        
        TaskStatisticsDTO stats = new TaskStatisticsDTO();
        stats.setTotalTasks(totalTasks);
        stats.setCompletedTasks(completedTasks);
        stats.setPendingTasks(pendingTasks);
        stats.setOverdueTasks(overdueTasks);
        stats.setTasksDueToday(tasksDueToday);
        stats.setHighPriorityTasks(highPriorityTasks);
        stats.setMediumPriorityTasks(mediumPriorityTasks);
        stats.setLowPriorityTasks(lowPriorityTasks);
        stats.setTasksByPriority(tasksByPriority);
        
        log.info("Task statistics calculated: total={}, completed={}, pending={}, overdue={}", 
                 totalTasks, completedTasks, pendingTasks, overdueTasks);
        
        return stats;
    }
    
    private TaskDTO mapToDTO(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setId(task.getId());
        dto.setUserId(task.getUserId());
        dto.setApplicationId(task.getApplicationId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setTaskType(task.getTaskType());
        dto.setPriority(task.getPriority());
        dto.setDueDate(task.getDueDate());
        dto.setIsCompleted(task.getIsCompleted());
        dto.setCompletedAt(task.getCompletedAt());
        dto.setCreatedAt(task.getCreatedAt());
        dto.setUpdatedAt(task.getUpdatedAt());
        
        // Computed fields
        if (task.getApplicationId() != null) {
            applicationRepository.findById(task.getApplicationId()).ifPresent(application -> {
                if (application.getJobOpportunity() != null) {
                    dto.setJobTitle(application.getJobOpportunity().getTitle());
                }
                if (application.getCompany() != null) {
                    dto.setCompanyName(application.getCompany().getName());
                }
            });
        }
        
        // Check if overdue
        if (task.getDueDate() != null && !task.getIsCompleted()) {
            dto.setIsOverdue(task.getDueDate().isBefore(LocalDate.now()));
            long days = ChronoUnit.DAYS.between(LocalDate.now(), task.getDueDate());
            dto.setDaysUntilDue((int) days);
        } else {
            dto.setIsOverdue(false);
        }
        
        return dto;
    }
}
