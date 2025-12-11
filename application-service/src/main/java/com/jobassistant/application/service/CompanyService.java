package com.jobassistant.application.service;

import com.jobassistant.application.dto.CompanyRequestDto;
import com.jobassistant.application.dto.CompanyResponseDto;
import com.jobassistant.application.entity.Company;
import com.jobassistant.application.repository.CompanyRepository;
import com.jobassistant.application.repository.JobOpportunityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CompanyService {
    
    private final CompanyRepository companyRepository;
    private final JobOpportunityRepository jobOpportunityRepository;
    
    public CompanyResponseDto createCompany(Long userId, CompanyRequestDto requestDto) {
        log.debug("Creating company for user: {}", userId);
        
        Company company = Company.builder()
                .userId(userId)
                .name(requestDto.getName())
                .website(requestDto.getWebsite())
                .industry(requestDto.getIndustry())
                .size(requestDto.getSize())
                .location(requestDto.getLocation())
                .logoUrl(requestDto.getLogoUrl())
                .notes(requestDto.getNotes())
                .build();
        
        Company savedCompany = companyRepository.save(company);
        return toResponseDto(savedCompany);
    }
    
    public CompanyResponseDto updateCompany(Long userId, Long companyId, CompanyRequestDto requestDto) {
        log.debug("Updating company {} for user: {}", companyId, userId);
        
        Company company = companyRepository.findByIdAndUserId(companyId, userId)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        
        company.setName(requestDto.getName());
        company.setWebsite(requestDto.getWebsite());
        company.setIndustry(requestDto.getIndustry());
        company.setSize(requestDto.getSize());
        company.setLocation(requestDto.getLocation());
        company.setLogoUrl(requestDto.getLogoUrl());
        company.setNotes(requestDto.getNotes());
        
        Company updatedCompany = companyRepository.save(company);
        return toResponseDto(updatedCompany);
    }
    
    @Transactional(readOnly = true)
    public CompanyResponseDto getCompanyById(Long userId, Long companyId) {
        log.debug("Getting company {} for user: {}", companyId, userId);
        
        Company company = companyRepository.findByIdAndUserId(companyId, userId)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        
        return toResponseDto(company);
    }
    
    @Transactional(readOnly = true)
    public Page<CompanyResponseDto> getAllCompanies(Long userId, Pageable pageable) {
        log.debug("Getting all companies for user: {}", userId);
        
        return companyRepository.findByUserId(userId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<CompanyResponseDto> searchCompanies(Long userId, String search, Pageable pageable) {
        log.debug("Searching companies for user {} with query: {}", userId, search);
        
        return companyRepository.searchByName(userId, search, pageable)
                .map(this::toResponseDto);
    }
    
    public void deleteCompany(Long userId, Long companyId) {
        log.debug("Deleting company {} for user: {}", companyId, userId);
        
        Company company = companyRepository.findByIdAndUserId(companyId, userId)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        
        companyRepository.delete(company);
    }
    
    @Transactional(readOnly = true)
    public Long getCompanyCount(Long userId) {
        return companyRepository.countByUserId(userId);
    }
    
    private CompanyResponseDto toResponseDto(Company company) {
        Long jobCount = jobOpportunityRepository.countByUserIdAndCompanyId(company.getUserId(), company.getId());
        
        return CompanyResponseDto.builder()
                .id(company.getId())
                .userId(company.getUserId())
                .name(company.getName())
                .website(company.getWebsite())
                .industry(company.getIndustry())
                .size(company.getSize())
                .location(company.getLocation())
                .logoUrl(company.getLogoUrl())
                .notes(company.getNotes())
                .createdAt(company.getCreatedAt())
                .updatedAt(company.getUpdatedAt())
                .jobCount(jobCount)
                .build();
    }
}
