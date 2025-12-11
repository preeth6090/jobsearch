package com.jobassistant.application.controller;

import com.jobassistant.application.dto.DashboardDataDto;
import com.jobassistant.application.service.DashboardService;
import com.jobassistant.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Slf4j
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardDataDto>> getDashboard(
            @RequestHeader("X-User-Id") Long userId) {
        
        log.info("GET /api/v1/dashboard - User ID: {}", userId);
        
        try {
            DashboardDataDto dashboardData = dashboardService.getDashboardData(userId);
            
            return ResponseEntity.ok(ApiResponse.<DashboardDataDto>builder()
                    .success(true)
                    .message("Dashboard data retrieved successfully")
                    .data(dashboardData)
                    .build());
                    
        } catch (Exception e) {
            log.error("Error retrieving dashboard data for user {}: {}", userId, e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.<DashboardDataDto>builder()
                            .success(false)
                            .message("Failed to retrieve dashboard data: " + e.getMessage())
                            .build());
        }
    }
}
