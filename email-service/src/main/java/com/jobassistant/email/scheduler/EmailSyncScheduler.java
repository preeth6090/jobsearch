package com.jobassistant.email.scheduler;

import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.repository.EmailAccountRepository;
import com.jobassistant.email.service.EmailSyncService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

/**
 * Email Sync Scheduler
 * Periodically syncs emails for all active accounts
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class EmailSyncScheduler {
    
    private final EmailAccountRepository emailAccountRepository;
    private final EmailSyncService emailSyncService;
    
    @Value("${email.sync.frequency-minutes:30}")
    private Integer syncFrequencyMinutes;
    
    /**
     * Scheduled email sync
     * Runs every configured interval (default: 30 minutes)
     */
    @Scheduled(fixedDelayString = "${email.sync.frequency-minutes:30}000", initialDelay = 60000)
    public void scheduledSync() {
        log.info("Starting scheduled email sync");
        
        try {
            // Get all active email accounts
            List<EmailAccount> activeAccounts = emailAccountRepository
                    .findByIsActive(true);
            
            log.info("Found {} active email accounts", activeAccounts.size());
            
            // Sync each account
            for (EmailAccount account : activeAccounts) {
                try {
                    String syncId = UUID.randomUUID().toString();
                    log.info("Syncing account: {} (syncId: {})", account.getEmailAddress(), syncId);
                    
                    emailSyncService.syncEmails(account, syncId);
                    
                } catch (Exception e) {
                    log.error("Error syncing account: {}", account.getEmailAddress(), e);
                }
            }
            
            log.info("Scheduled email sync completed");
            
        } catch (Exception e) {
            log.error("Error in scheduled email sync", e);
        }
    }
}
