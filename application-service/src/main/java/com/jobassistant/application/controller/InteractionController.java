package com.jobassistant.application.controller;

import com.jobassistant.application.dto.InteractionRequestDto;
import com.jobassistant.application.dto.InteractionResponseDto;
import com.jobassistant.application.service.InteractionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/interactions")
@RequiredArgsConstructor
@Slf4j
public class InteractionController {
    
    private final InteractionService interactionService;
    
    @PostMapping
    public ResponseEntity<InteractionResponseDto> createInteraction(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody InteractionRequestDto requestDto) {
        log.info("Creating interaction for user: {}", userId);
        InteractionResponseDto response = interactionService.createInteraction(userId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<InteractionResponseDto> updateInteraction(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody InteractionRequestDto requestDto) {
        log.info("Updating interaction {} for user: {}", id, userId);
        InteractionResponseDto response = interactionService.updateInteraction(userId, id, requestDto);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<InteractionResponseDto> getInteractionById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Getting interaction {} for user: {}", id, userId);
        InteractionResponseDto response = interactionService.getInteractionById(userId, id);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<Page<InteractionResponseDto>> getAllInteractions(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 20, sort = "occurredAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting all interactions for user: {}", userId);
        Page<InteractionResponseDto> response = interactionService.getAllInteractions(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<Page<InteractionResponseDto>> getInteractionsByApplication(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long applicationId,
            @PageableDefault(size = 20, sort = "occurredAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting interactions for application {} and user: {}", applicationId, userId);
        Page<InteractionResponseDto> response = interactionService.getInteractionsByApplication(userId, applicationId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/type/{type}")
    public ResponseEntity<Page<InteractionResponseDto>> getInteractionsByType(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String type,
            @PageableDefault(size = 20, sort = "occurredAt", direction = Sort.Direction.DESC) Pageable pageable) {
        log.info("Getting interactions of type {} for user: {}", type, userId);
        Page<InteractionResponseDto> response = interactionService.getInteractionsByType(userId, type, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/recent")
    public ResponseEntity<List<InteractionResponseDto>> getRecentInteractions(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        log.info("Getting interactions between {} and {} for user: {}", startDate, endDate, userId);
        List<InteractionResponseDto> response = interactionService.getRecentInteractions(userId, startDate, endDate);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getInteractionCount(@RequestHeader("X-User-Id") Long userId) {
        log.info("Getting interaction count for user: {}", userId);
        Long count = interactionService.getInteractionCount(userId);
        return ResponseEntity.ok(count);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInteraction(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Deleting interaction {} for user: {}", id, userId);
        interactionService.deleteInteraction(userId, id);
        return ResponseEntity.noContent().build();
    }
}
