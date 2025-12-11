package com.jobassistant.application.controller;

import com.jobassistant.application.dto.CompanyRequestDto;
import com.jobassistant.application.dto.CompanyResponseDto;
import com.jobassistant.application.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor
@Slf4j
public class CompanyController {
    
    private final CompanyService companyService;
    
    @PostMapping
    public ResponseEntity<CompanyResponseDto> createCompany(
            @RequestHeader("X-User-Id") Long userId,
            @Valid @RequestBody CompanyRequestDto requestDto) {
        log.info("Creating company for user: {}", userId);
        CompanyResponseDto response = companyService.createCompany(userId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<CompanyResponseDto> updateCompany(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequestDto requestDto) {
        log.info("Updating company {} for user: {}", id, userId);
        CompanyResponseDto response = companyService.updateCompany(userId, id, requestDto);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponseDto> getCompanyById(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Getting company {} for user: {}", id, userId);
        CompanyResponseDto response = companyService.getCompanyById(userId, id);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping
    public ResponseEntity<Page<CompanyResponseDto>> getAllCompanies(
            @RequestHeader("X-User-Id") Long userId,
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        log.info("Getting all companies for user: {}", userId);
        Page<CompanyResponseDto> response = companyService.getAllCompanies(userId, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<CompanyResponseDto>> searchCompanies(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam String query,
            @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        log.info("Searching companies for user {} with query: {}", userId, query);
        Page<CompanyResponseDto> response = companyService.searchCompanies(userId, query, pageable);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/count")
    public ResponseEntity<Long> getCompanyCount(@RequestHeader("X-User-Id") Long userId) {
        log.info("Getting company count for user: {}", userId);
        Long count = companyService.getCompanyCount(userId);
        return ResponseEntity.ok(count);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCompany(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long id) {
        log.info("Deleting company {} for user: {}", id, userId);
        companyService.deleteCompany(userId, id);
        return ResponseEntity.noContent().build();
    }
}
