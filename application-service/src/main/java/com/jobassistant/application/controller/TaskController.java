package com.jobassistant.application.controller;

import com.jobassistant.application.dto.*;
import com.jobassistant.application.service.TaskService;
import com.jobassistant.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/tasks")
@RequiredArgsConstructor
@Slf4j
@Validated
public class TaskController {
    
    private final TaskService taskService;
    
    @PostMapping
    public ResponseEntity<ApiResponse<TaskDTO>> createTask(
            @RequestHeader("X-User-Id") Long userId,
            @Validated @RequestBody TaskCreateDTO createDTO) {
        
        log.info("POST /api/v1/tasks - Creating task for user: {}", userId);
        
        TaskDTO task = taskService.createTask(userId, createDTO);
        ApiResponse<TaskDTO> response = ApiResponse.<TaskDTO>builder()
                .success(true)
                .message("Task created successfully")
                .data(task)
                .build();
        
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getAllTasks(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks - Fetching all tasks for user: {}", userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getAllTasks(userId, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDTO>> getTaskById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("GET /api/v1/tasks/{} - Fetching task for user: {}", id, userId);
        
        TaskDTO task = taskService.getTaskById(userId, id);
        ApiResponse<TaskDTO> response = ApiResponse.<TaskDTO>builder()
                .success(true)
                .message("Task retrieved successfully")
                .data(task)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDTO>> updateTask(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Validated @RequestBody TaskUpdateDTO updateDTO) {
        
        log.info("PUT /api/v1/tasks/{} - Updating task for user: {}", id, userId);
        
        TaskDTO task = taskService.updateTask(userId, id, updateDTO);
        ApiResponse<TaskDTO> response = ApiResponse.<TaskDTO>builder()
                .success(true)
                .message("Task updated successfully")
                .data(task)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("DELETE /api/v1/tasks/{} - Deleting task for user: {}", id, userId);
        
        taskService.deleteTask(userId, id);
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .success(true)
                .message("Task deleted successfully")
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getTasksByApplication(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long applicationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/application/{} - Fetching tasks for user: {}", applicationId, userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getTasksByApplication(userId, applicationId, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/status/{isCompleted}")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getTasksByStatus(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Boolean isCompleted,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/status/{} - Fetching tasks for user: {}", isCompleted, userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getTasksByStatus(userId, isCompleted, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/priority/{priority}")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getTasksByPriority(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String priority,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/priority/{} - Fetching tasks for user: {}", priority, userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getTasksByPriority(userId, priority, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/overdue")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getOverdueTasks(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/overdue - Fetching overdue tasks for user: {}", userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getOverdueTasks(userId, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Overdue tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getUpcomingTasks(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/upcoming - Fetching upcoming tasks for user: {}", userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getUpcomingTasks(userId, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Upcoming tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/due-today")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getTasksDueToday(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/due-today - Fetching tasks due today for user: {}", userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getTasksDueToday(userId, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks due today retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/due-range")
    public ResponseEntity<ApiResponse<Page<TaskDTO>>> getTasksDueInRange(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dueDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        log.info("GET /api/v1/tasks/due-range - Fetching tasks between {} and {} for user: {}", 
                 startDate, endDate, userId);
        
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<TaskDTO> tasks = taskService.getTasksDueInRange(userId, startDate, endDate, pageable);
        ApiResponse<Page<TaskDTO>> response = ApiResponse.<Page<TaskDTO>>builder()
                .success(true)
                .message("Tasks retrieved successfully")
                .data(tasks)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<TaskStatisticsDTO>> getTaskStatistics(
            @RequestHeader("X-User-Id") Long userId) {
        
        log.info("GET /api/v1/tasks/statistics - Fetching statistics for user: {}", userId);
        
        TaskStatisticsDTO statistics = taskService.getTaskStatistics(userId);
        ApiResponse<TaskStatisticsDTO> response = ApiResponse.<TaskStatisticsDTO>builder()
                .success(true)
                .message("Task statistics retrieved successfully")
                .data(statistics)
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<TaskDTO>> toggleTaskCompletion(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        
        log.info("PATCH /api/v1/tasks/{}/toggle - Toggling completion for user: {}", id, userId);
        
        TaskDTO task = taskService.toggleTaskCompletion(userId, id);
        ApiResponse<TaskDTO> response = ApiResponse.<TaskDTO>builder()
                .success(true)
                .message("Task completion status toggled successfully")
                .data(task)
                .build();
        
        return ResponseEntity.ok(response);
    }
}
