package com.jobassistant.application.service;

import com.jobassistant.application.dto.ApplicationRequestDto;
import com.jobassistant.application.dto.ApplicationResponseDto;
import com.jobassistant.application.dto.ApplicationStatusUpdateDto;
import com.jobassistant.application.entity.Application;
import com.jobassistant.application.entity.Company;
import com.jobassistant.application.entity.JobOpportunity;
import com.jobassistant.application.repository.ApplicationRepository;
import com.jobassistant.application.repository.CompanyRepository;
import com.jobassistant.application.repository.InteractionRepository;
import com.jobassistant.application.repository.InterviewRepository;
import com.jobassistant.application.repository.JobOpportunityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ApplicationService {
    
    private final ApplicationRepository applicationRepository;
    private final JobOpportunityRepository jobOpportunityRepository;
    private final CompanyRepository companyRepository;
    private final InteractionRepository interactionRepository;
    private final InterviewRepository interviewRepository;
    
    public ApplicationResponseDto createApplication(Long userId, ApplicationRequestDto requestDto) {
        log.debug("Creating application for user: {}", userId);
        
        Application application = Application.builder()
                .userId(userId)
                .jobOpportunityId(requestDto.getJobOpportunityId())
                .companyId(requestDto.getCompanyId())
                .status(requestDto.getStatus())
                .appliedDate(requestDto.getAppliedDate())
                .recruiterName(requestDto.getRecruiterName())
                .recruiterEmail(requestDto.getRecruiterEmail())
                .recruiterPhone(requestDto.getRecruiterPhone())
                .notes(requestDto.getNotes())
                .build();
        
        Application savedApplication = applicationRepository.save(application);
        return toResponseDto(savedApplication);
    }
    
    public ApplicationResponseDto updateApplication(Long userId, Long applicationId, ApplicationRequestDto requestDto) {
        log.debug("Updating application {} for user: {}", applicationId, userId);
        
        Application application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        application.setJobOpportunityId(requestDto.getJobOpportunityId());
        application.setCompanyId(requestDto.getCompanyId());
        application.setStatus(requestDto.getStatus());
        application.setAppliedDate(requestDto.getAppliedDate());
        application.setRecruiterName(requestDto.getRecruiterName());
        application.setRecruiterEmail(requestDto.getRecruiterEmail());
        application.setRecruiterPhone(requestDto.getRecruiterPhone());
        application.setNotes(requestDto.getNotes());
        
        Application updatedApplication = applicationRepository.save(application);
        return toResponseDto(updatedApplication);
    }
    
    public ApplicationResponseDto updateApplicationStatus(Long userId, Long applicationId, ApplicationStatusUpdateDto statusDto) {
        log.debug("Updating status of application {} for user: {}", applicationId, userId);
        
        Application application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        application.setStatus(statusDto.getStatus());
        if (statusDto.getNotes() != null) {
            application.setNotes(statusDto.getNotes());
        }
        
        Application updatedApplication = applicationRepository.save(application);
        return toResponseDto(updatedApplication);
    }
    
    @Transactional(readOnly = true)
    public ApplicationResponseDto getApplicationById(Long userId, Long applicationId) {
        log.debug("Getting application {} for user: {}", applicationId, userId);
        
        Application application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        return toResponseDto(application);
    }
    
    @Transactional(readOnly = true)
    public Page<ApplicationResponseDto> getAllApplications(Long userId, Pageable pageable) {
        log.debug("Getting all applications for user: {}", userId);
        
        return applicationRepository.findByUserId(userId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<ApplicationResponseDto> getApplicationsByStatus(Long userId, String status, Pageable pageable) {
        log.debug("Getting applications with status {} for user: {}", status, userId);
        
        return applicationRepository.findByUserIdAndStatus(userId, status, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<ApplicationResponseDto> getApplicationsByJob(Long userId, Long jobId, Pageable pageable) {
        log.debug("Getting applications for job {} and user: {}", jobId, userId);
        
        return applicationRepository.findByUserIdAndJobOpportunityId(userId, jobId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<ApplicationResponseDto> getApplicationsByCompany(Long userId, Long companyId, Pageable pageable) {
        log.debug("Getting applications for company {} and user: {}", companyId, userId);
        
        return applicationRepository.findByUserIdAndCompanyId(userId, companyId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public List<ApplicationResponseDto> getApplicationsByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        log.debug("Getting applications between {} and {} for user: {}", startDate, endDate, userId);
        
        return applicationRepository.findByDateRange(userId, startDate, endDate)
                .stream()
                .map(this::toResponseDto)
                .toList();
    }
    
    public void deleteApplication(Long userId, Long applicationId) {
        log.debug("Deleting application {} for user: {}", applicationId, userId);
        
        Application application = applicationRepository.findByIdAndUserId(applicationId, userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        applicationRepository.delete(application);
    }
    
    @Transactional(readOnly = true)
    public Long getApplicationCount(Long userId) {
        return applicationRepository.countByUserId(userId);
    }
    
    @Transactional(readOnly = true)
    public Long getApplicationCountByStatus(Long userId, String status) {
        return applicationRepository.countByUserIdAndStatus(userId, status);
    }
    
    private ApplicationResponseDto toResponseDto(Application application) {
        String jobTitle = null;
        if (application.getJobOpportunityId() != null) {
            jobTitle = jobOpportunityRepository.findById(application.getJobOpportunityId())
                    .map(JobOpportunity::getTitle)
                    .orElse(null);
        }
        
        String companyName = null;
        if (application.getCompanyId() != null) {
            companyName = companyRepository.findById(application.getCompanyId())
                    .map(Company::getName)
                    .orElse(null);
        }
        
        Long interactionCount = interactionRepository.countByUserIdAndApplicationId(application.getUserId(), application.getId());
        Long interviewCount = interviewRepository.countByUserIdAndApplicationId(application.getUserId(), application.getId());
        
        return ApplicationResponseDto.builder()
                .id(application.getId())
                .userId(application.getUserId())
                .jobOpportunityId(application.getJobOpportunityId())
                .jobTitle(jobTitle)
                .companyId(application.getCompanyId())
                .companyName(companyName)
                .status(application.getStatus())
                .appliedDate(application.getAppliedDate())
                .recruiterName(application.getRecruiterName())
                .recruiterEmail(application.getRecruiterEmail())
                .recruiterPhone(application.getRecruiterPhone())
                .notes(application.getNotes())
                .createdAt(application.getCreatedAt())
                .updatedAt(application.getUpdatedAt())
                .interactionCount(interactionCount)
                .interviewCount(interviewCount)
                .build();
    }
}
