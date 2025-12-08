package com.jobassistant.email.service;

import com.jobassistant.common.exception.ResourceNotFoundException;
import com.jobassistant.common.exception.UnauthorizedException;
import com.jobassistant.email.dto.EmailAccountDto;
import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.repository.EmailAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Email Account Service
 * Manages email accounts and sync operations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailAccountService {
    
    private final EmailAccountRepository emailAccountRepository;
    private final EmailSyncService emailSyncService;
    
    /**
     * Get all email accounts for a user
     */
    public List<EmailAccountDto> getEmailAccounts(Long userId) {
        log.info("Getting email accounts for user: {}", userId);
        
        List<EmailAccount> accounts = emailAccountRepository.findByUserId(userId);
        
        return accounts.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }
    
    /**
     * Get email account by ID
     */
    public EmailAccountDto getEmailAccount(Long userId, Long accountId) {
        log.info("Getting email account {} for user: {}", accountId, userId);
        
        EmailAccount account = emailAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("EmailAccount", accountId));
        
        // Verify ownership
        if (!account.getUserId().equals(userId)) {
            throw new UnauthorizedException("You don't have access to this email account");
        }
        
        return mapToDto(account);
    }
    
    /**
     * Disconnect email account
     */
    @Transactional
    public void disconnectAccount(Long userId, Long accountId) {
        log.info("Disconnecting email account {} for user: {}", accountId, userId);
        
        EmailAccount account = emailAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("EmailAccount", accountId));
        
        // Verify ownership
        if (!account.getUserId().equals(userId)) {
            throw new UnauthorizedException("You don't have access to this email account");
        }
        
        // Mark as inactive instead of deleting
        account.setIsActive(false);
        emailAccountRepository.save(account);
        
        log.info("Email account disconnected successfully");
    }
    
    /**
     * Trigger manual sync for an account
     */
    public String triggerSync(Long userId, Long accountId) {
        log.info("Triggering sync for account {} and user: {}", accountId, userId);
        
        EmailAccount account = emailAccountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("EmailAccount", accountId));
        
        // Verify ownership
        if (!account.getUserId().equals(userId)) {
            throw new UnauthorizedException("You don't have access to this email account");
        }
        
        // Generate sync ID
        String syncId = UUID.randomUUID().toString();
        
        // Trigger async sync
        emailSyncService.syncEmails(account, syncId);
        
        return syncId;
    }
    
    /**
     * Map entity to DTO
     */
    private EmailAccountDto mapToDto(EmailAccount account) {
        boolean tokenExpired = account.getTokenExpiry() != null && 
                               account.getTokenExpiry().isBefore(LocalDateTime.now());
        
        return EmailAccountDto.builder()
                .id(account.getId())
                .provider(account.getProvider())
                .emailAddress(account.getEmailAddress())
                .isActive(account.getIsActive())
                .lastSyncAt(account.getLastSyncAt() != null ? account.getLastSyncAt().toString() : null)
                .createdAt(account.getCreatedAt() != null ? account.getCreatedAt().toString() : null)
                .tokenExpired(tokenExpired)
                .build();
    }
}
