package com.jobassistant.application.service;

import com.jobassistant.application.dto.InteractionRequestDto;
import com.jobassistant.application.dto.InteractionResponseDto;
import com.jobassistant.application.entity.Application;
import com.jobassistant.application.entity.Company;
import com.jobassistant.application.entity.Interaction;
import com.jobassistant.application.entity.JobOpportunity;
import com.jobassistant.application.repository.ApplicationRepository;
import com.jobassistant.application.repository.CompanyRepository;
import com.jobassistant.application.repository.InteractionRepository;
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
public class InteractionService {
    
    private final InteractionRepository interactionRepository;
    private final ApplicationRepository applicationRepository;
    private final JobOpportunityRepository jobOpportunityRepository;
    private final CompanyRepository companyRepository;
    
    public InteractionResponseDto createInteraction(Long userId, InteractionRequestDto requestDto) {
        log.debug("Creating interaction for user: {}", userId);
        
        // Verify application belongs to user
        applicationRepository.findByIdAndUserId(requestDto.getApplicationId(), userId)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        
        Interaction interaction = Interaction.builder()
                .userId(userId)
                .applicationId(requestDto.getApplicationId())
                .interactionType(requestDto.getInteractionType())
                .direction(requestDto.getDirection())
                .subject(requestDto.getSubject())
                .content(requestDto.getContent())
                .emailMessageId(requestDto.getEmailMessageId())
                .occurredAt(requestDto.getOccurredAt())
                .build();
        
        Interaction savedInteraction = interactionRepository.save(interaction);
        return toResponseDto(savedInteraction);
    }
    
    public InteractionResponseDto updateInteraction(Long userId, Long interactionId, InteractionRequestDto requestDto) {
        log.debug("Updating interaction {} for user: {}", interactionId, userId);
        
        Interaction interaction = interactionRepository.findByIdAndUserId(interactionId, userId)
                .orElseThrow(() -> new RuntimeException("Interaction not found"));
        
        interaction.setApplicationId(requestDto.getApplicationId());
        interaction.setInteractionType(requestDto.getInteractionType());
        interaction.setDirection(requestDto.getDirection());
        interaction.setSubject(requestDto.getSubject());
        interaction.setContent(requestDto.getContent());
        interaction.setEmailMessageId(requestDto.getEmailMessageId());
        interaction.setOccurredAt(requestDto.getOccurredAt());
        
        Interaction updatedInteraction = interactionRepository.save(interaction);
        return toResponseDto(updatedInteraction);
    }
    
    @Transactional(readOnly = true)
    public InteractionResponseDto getInteractionById(Long userId, Long interactionId) {
        log.debug("Getting interaction {} for user: {}", interactionId, userId);
        
        Interaction interaction = interactionRepository.findByIdAndUserId(interactionId, userId)
                .orElseThrow(() -> new RuntimeException("Interaction not found"));
        
        return toResponseDto(interaction);
    }
    
    @Transactional(readOnly = true)
    public Page<InteractionResponseDto> getAllInteractions(Long userId, Pageable pageable) {
        log.debug("Getting all interactions for user: {}", userId);
        
        return interactionRepository.findByUserId(userId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<InteractionResponseDto> getInteractionsByApplication(Long userId, Long applicationId, Pageable pageable) {
        log.debug("Getting interactions for application {} and user: {}", applicationId, userId);
        
        return interactionRepository.findByUserIdAndApplicationId(userId, applicationId, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public Page<InteractionResponseDto> getInteractionsByType(Long userId, String type, Pageable pageable) {
        log.debug("Getting interactions of type {} for user: {}", type, userId);
        
        return interactionRepository.findByUserIdAndInteractionType(userId, type, pageable)
                .map(this::toResponseDto);
    }
    
    @Transactional(readOnly = true)
    public List<InteractionResponseDto> getRecentInteractions(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        log.debug("Getting interactions between {} and {} for user: {}", startDate, endDate, userId);
        
        return interactionRepository.findRecentInteractions(userId, startDate, endDate)
                .stream()
                .map(this::toResponseDto)
                .toList();
    }
    
    public void deleteInteraction(Long userId, Long interactionId) {
        log.debug("Deleting interaction {} for user: {}", interactionId, userId);
        
        Interaction interaction = interactionRepository.findByIdAndUserId(interactionId, userId)
                .orElseThrow(() -> new RuntimeException("Interaction not found"));
        
        interactionRepository.delete(interaction);
    }
    
    @Transactional(readOnly = true)
    public Long getInteractionCount(Long userId) {
        return interactionRepository.countByUserId(userId);
    }
    
    private InteractionResponseDto toResponseDto(Interaction interaction) {
        String jobTitle = null;
        String companyName = null;
        
        if (interaction.getApplicationId() != null) {
            Application application = applicationRepository.findById(interaction.getApplicationId()).orElse(null);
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
        
        return InteractionResponseDto.builder()
                .id(interaction.getId())
                .userId(interaction.getUserId())
                .applicationId(interaction.getApplicationId())
                .jobTitle(jobTitle)
                .companyName(companyName)
                .interactionType(interaction.getInteractionType())
                .direction(interaction.getDirection())
                .subject(interaction.getSubject())
                .content(interaction.getContent())
                .emailMessageId(interaction.getEmailMessageId())
                .occurredAt(interaction.getOccurredAt())
                .createdAt(interaction.getCreatedAt())
                .build();
    }
}
