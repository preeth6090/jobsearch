package com.jobassistant.application.service;

import com.jobassistant.application.dto.InterviewRequestDto;
import com.jobassistant.application.dto.InterviewResponseDto;
import com.jobassistant.application.dto.InterviewStatusUpdateDto;
import com.jobassistant.application.entity.Application;
import com.jobassistant.application.entity.Company;
import com.jobassistant.application.entity.Interview;
import com.jobassistant.application.entity.JobOpportunity;
import com.jobassistant.application.repository.ApplicationRepository;
import com.jobassistant.application.repository.CompanyRepository;
import com.jobassistant.application.repository.InterviewRepository;
import com.jobassistant.application.repository.JobOpportunityRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class InterviewService {
    
    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final JobOpportunityRepository jobOpportunityRepository;
    private final CompanyRepository companyRepository;
    
    public InterviewResponseDto createInterview(Long userId, InterviewRequestDto requestDto) {
        log.debug("Creating interview for user: {}", userId);
        
        // Verify application belongs to user
        applicationRepository.findByIdAndUserId(requestDto.getApplicationId(), userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        Interview interview = Interview.builder()
                .userId(userId)
                .applicationId(requestDto.getApplicationId())
                .interviewType(requestDto.getInterviewType())
                .scheduledAt(requestDto.getScheduledAt())
                .durationMinutes(requestDto.getDurationMinutes())
                .mode(requestDto.getMode())
                .meetingLink(requestDto.getMeetingLink())
                .interviewerName(requestDto.getInterviewerName())
                .interviewerEmail(requestDto.getInterviewerEmail())
                .status(requestDto.getStatus() != null ? requestDto.getStatus() : "scheduled")
                .feedback(requestDto.getFeedback())
                .build();
        
        Interview savedInterview = interviewRepository.save(interview);
        return toResponseDto(savedInterview);
    }
    
    public InterviewResponseDto updateInterview(Long userId, Long interviewId, InterviewRequestDto requestDto) {
        log.debug("Updating interview {} for user: {}", interviewId, userId);
        
        Interview interview = interviewRepository.findByIdAndUserId(interviewId, userId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));
        
        interview.setApplicationId(requestDto.getApplicationId());
        interview.setInterviewType(requestDto.getInterviewType());
        interview.setScheduledAt(requestDto.getScheduledAt());
        interview.setDurationMinutes(requestDto.getDurationMinutes());
        interview.setMode(requestDto.getMode());
        interview.setMeetingLink(requestDto.getMeetingLink());
        interview.setInterviewerName(requestDto.getInterviewerName());
        interview.setInterviewerEmail(requestDto.getInterviewerEmail());
        if (requestDto.getStatus() != null) {
            interview.setStatus(requestDto.getStatus());
        }
        interview.setFeedback(requestDto.getFeedback());
        
        Interview updatedInterview = interviewRepository.save(interview);
        return toResponseDto(updatedInterview);
    }
    
    public InterviewResponseDto updateInterviewStatus(Long userId, Long interviewId, InterviewStatusUpdateDto statusDto) {
        log.debug("Updating status of interview {} for user: {}", interviewId, userId);
        
        Interview interview = interviewRepository.findByIdAndUserId(interviewId, userId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));
        
        interview.setStatus(statusDto.getStatus());
        if (statusDto.getFeedback() != null) {
            interview.setFeedback(statusDto.getFeedback());
        }
        
        Interview updatedInterview = interviewRepository.save(interview);
        return toResponseDto(updatedInterview);
    }
    
    @Transactional(readOnly = true)
    public InterviewResponseDto getInterviewById(Long userId, Long interviewId) {
        log.debug("Getting interview {} for user: {}", interviewId, userId);
        
        Interview interview = interviewRepository.findByIdAndUserId(interviewId, userId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));
        
        return toResponseDto(interview);
    }
    
    @Transactional(readOnly = true)
    public Page<InterviewResponseDto> getAllInterviews(Long userId, Pageable pageable) {
        log.debug("Getting all interviews for user: {}", userId);
        
        return interviewRepository.findByUserId(userId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<InterviewResponseDto> getInterviewsByApplication(Long userId, Long applicationId, Pageable pageable) {
        log.debug("Getting interviews for application {} and user: {}", applicationId, userId);
        
        return interviewRepository.findByUserIdAndApplicationId(userId, applicationId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<InterviewResponseDto> getInterviewsByStatus(Long userId, String status, Pageable pageable) {
        log.debug("Getting interviews with status {} for user: {}", status, userId);
        
        return interviewRepository.findByUserIdAndStatus(userId, status, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public List<InterviewResponseDto> getInterviewsByDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        log.debug("Getting interviews between {} and {} for user: {}", startDate, endDate, userId);
        
        return interviewRepository.findByScheduledDateRange(userId, startDate, endDate)
                .stream()
                .map(this::toResponseDto)
                .toList();
    }
    
    @Transactional(readOnly = true)
    public List<InterviewResponseDto> getUpcomingInterviews(Long userId) {
        log.debug("Getting upcoming interviews for user: {}", userId);
        
        return interviewRepository.findUpcomingInterviews(userId, LocalDateTime.now())
                .stream()
                .map(this::toResponseDto)
                .toList();
    }
    
    public void deleteInterview(Long userId, Long interviewId) {
        log.debug("Deleting interview {} for user: {}", interviewId, userId);
        
        Interview interview = interviewRepository.findByIdAndUserId(interviewId, userId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));
        
        interviewRepository.delete(interview);
    }
    
    @Transactional(readOnly = true)
    public Long getInterviewCount(Long userId) {
        return interviewRepository.countByUserId(userId);
    }
    
    @Transactional(readOnly = true)
    public Long getInterviewCountByStatus(Long userId, String status) {
        return interviewRepository.countByUserIdAndStatus(userId, status);
    }
    
    private InterviewResponseDto toResponseDto(Interview interview) {
        String jobTitle = null;
        String companyName = null;
        
        if (interview.getApplicationId() != null) {
            Application application = applicationRepository.findById(interview.getApplicationId()).orElse(null);
            if (application != null) {
                if (application.getJobOpportunityId() != null) {
                    jobTitle = jobOpportunityRepository.findById(application.getJobOpportunityId())
                            .map(JobOpportunity::getTitle)
                            .orElse(null);
                }
                if (application.getCompanyId() != null) {
                    companyName = companyRepository.findById(application.getCompanyId())
                            .map(Company::getName)
                            .orElse(null);
                }
            }
        }
        
        return InterviewResponseDto.builder()
                .id(interview.getId())
                .userId(interview.getUserId())
                .applicationId(interview.getApplicationId())
                .jobTitle(jobTitle)
                .companyName(companyName)
                .interviewType(interview.getInterviewType())
                .scheduledAt(interview.getScheduledAt())
                .durationMinutes(interview.getDurationMinutes())
                .mode(interview.getMode())
                .meetingLink(interview.getMeetingLink())
                .interviewerName(interview.getInterviewerName())
                .interviewerEmail(interview.getInterviewerEmail())
                .status(interview.getStatus())
                .feedback(interview.getFeedback())
                .createdAt(interview.getCreatedAt())
                .updatedAt(interview.getUpdatedAt())
                .build();
    }
}
