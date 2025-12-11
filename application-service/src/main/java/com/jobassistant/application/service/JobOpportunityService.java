package com.jobassistant.application.service;

import com.jobassistant.application.dto.JobOpportunityRequestDto;
import com.jobassistant.application.dto.JobOpportunityResponseDto;
import com.jobassistant.application.entity.Company;
import com.jobassistant.application.entity.JobOpportunity;
import com.jobassistant.application.repository.ApplicationRepository;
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
public class JobOpportunityService {
    
    private final JobOpportunityRepository jobOpportunityRepository;
    private final CompanyRepository companyRepository;
    private final ApplicationRepository applicationRepository;
    
    public JobOpportunityResponseDto createJobOpportunity(Long userId, JobOpportunityRequestDto requestDto) {
        log.debug("Creating job opportunity for user: {}", userId);
        
        JobOpportunity job = JobOpportunity.builder()
                .userId(userId)
                .companyId(requestDto.getCompanyId())
                .title(requestDto.getTitle())
                .description(requestDto.getDescription())
                .location(requestDto.getLocation())
                .jobType(requestDto.getJobType())
                .ctcMin(requestDto.getCtcMin())
                .ctcMax(requestDto.getCtcMax())
                .skillsRequired(requestDto.getSkillsRequired())
                .experienceRequired(requestDto.getExperienceRequired())
                .jdUrl(requestDto.getJdUrl())
                .matchScore(requestDto.getMatchScore())
                .source(requestDto.getSource())
                .build();
        
        JobOpportunity savedJob = jobOpportunityRepository.save(job);
        return toResponseDto(savedJob);
    }
    
    public JobOpportunityResponseDto updateJobOpportunity(Long userId, Long jobId, JobOpportunityRequestDto requestDto) {
        log.debug("Updating job opportunity {} for user: {}", jobId, userId);
        
        JobOpportunity job = jobOpportunityRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new RuntimeException("Job opportunity not found"));
        
        job.setCompanyId(requestDto.getCompanyId());
        job.setTitle(requestDto.getTitle());
        job.setDescription(requestDto.getDescription());
        job.setLocation(requestDto.getLocation());
        job.setJobType(requestDto.getJobType());
        job.setCtcMin(requestDto.getCtcMin());
        job.setCtcMax(requestDto.getCtcMax());
        job.setSkillsRequired(requestDto.getSkillsRequired());
        job.setExperienceRequired(requestDto.getExperienceRequired());
        job.setJdUrl(requestDto.getJdUrl());
        job.setMatchScore(requestDto.getMatchScore());
        job.setSource(requestDto.getSource());
        
        JobOpportunity updatedJob = jobOpportunityRepository.save(job);
        return toResponseDto(updatedJob);
    }
    
    @Transactional(readOnly = true)
    public JobOpportunityResponseDto getJobOpportunityById(Long userId, Long jobId) {
        log.debug("Getting job opportunity {} for user: {}", jobId, userId);
        
        JobOpportunity job = jobOpportunityRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new RuntimeException("Job opportunity not found"));
        
        return toResponseDto(job);
    }
    
    @Transactional(readOnly = true)
    public Page<JobOpportunityResponseDto> getAllJobOpportunities(Long userId, Pageable pageable) {
        log.debug("Getting all job opportunities for user: {}", userId);
        
        return jobOpportunityRepository.findByUserId(userId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<JobOpportunityResponseDto> getJobOpportunitiesByCompany(Long userId, Long companyId, Pageable pageable) {
        log.debug("Getting job opportunities for company {} and user: {}", companyId, userId);
        
        return jobOpportunityRepository.findByUserIdAndCompanyId(userId, companyId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<JobOpportunityResponseDto> searchJobOpportunities(Long userId, String search, Pageable pageable) {
        log.debug("Searching job opportunities for user {} with query: {}", userId, search);
        
        return jobOpportunityRepository.searchJobs(userId, search, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<JobOpportunityResponseDto> getTopMatches(Long userId, Pageable pageable) {
        log.debug("Getting top matching job opportunities for user: {}", userId);
        
        return jobOpportunityRepository.findTopMatches(userId, pageable)
                .map(this::toResponseDto);
    }
    
    public void deleteJobOpportunity(Long userId, Long jobId) {
        log.debug("Deleting job opportunity {} for user: {}", jobId, userId);
        
        JobOpportunity job = jobOpportunityRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new RuntimeException("Job opportunity not found"));
        
        jobOpportunityRepository.delete(job);
    }
    
    @Transactional(readOnly = true)
    public Long getJobOpportunityCount(Long userId) {
        return jobOpportunityRepository.countByUserId(userId);
    }
    
    private JobOpportunityResponseDto toResponseDto(JobOpportunity job) {
        String companyName = null;
        if (job.getCompanyId() != null) {
            companyName = companyRepository.findById(job.getCompanyId())
                    .map(Company::getName)
                    .orElse(null);
        }
        
        Long applicationCount = applicationRepository.countByUserIdAndJobOpportunityId(job.getUserId(), job.getId());
        
        return JobOpportunityResponseDto.builder()
                .id(job.getId())
                .userId(job.getUserId())
                .companyId(job.getCompanyId())
                .companyName(companyName)
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .ctcMin(job.getCtcMin())
                .ctcMax(job.getCtcMax())
                .skillsRequired(job.getSkillsRequired())
                .experienceRequired(job.getExperienceRequired())
                .jdUrl(job.getJdUrl())
                .matchScore(job.getMatchScore())
                .source(job.getSource())
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .applicationCount(applicationCount)
                .build();
    }
}
