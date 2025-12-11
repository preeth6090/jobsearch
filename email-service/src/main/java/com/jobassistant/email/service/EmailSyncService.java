package com.jobassistant.email.service;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.gmail.Gmail;
import com.google.api.services.gmail.model.ListMessagesResponse;
import com.google.api.services.gmail.model.Message;
import com.google.api.services.gmail.model.MessagePart;
import com.google.api.services.gmail.model.MessagePartHeader;
import com.jobassistant.email.entity.Email;
import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.repository.EmailAccountRepository;
import com.jobassistant.email.repository.EmailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

/**
 * Email Sync Service
 * Handles fetching emails from Gmail API
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailSyncService {
    
    private final EmailRepository emailRepository;
    private final EmailAccountRepository emailAccountRepository;
    private final GmailOAuthService gmailOAuthService;
    private final EmailClassificationService emailClassificationService;
    
    @Value("${email.sync.batch-size:100}")
    private Integer batchSize;
    
    @Value("${email.sync.initial-sync-days:30}")
    private Integer initialSyncDays;
    
    @Value("${google.gmail.api.application-name}")
    private String applicationName;
    
    private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    
    /**
     * Sync emails for an account (async)
     */
    @Async
    @Transactional
    public void syncEmails(EmailAccount account, String syncId) {
        log.info("Starting email sync for account: {} (syncId: {})", account.getEmailAddress(), syncId);
        
        try {
            // Get valid access token
            String accessToken = gmailOAuthService.getValidAccessToken(account.getUserId());
            
            // Create Gmail service
            Gmail gmailService = createGmailService(accessToken);
            
            // Determine sync start date
            LocalDateTime syncAfter = account.getLastSyncAt() != null 
                    ? account.getLastSyncAt() 
                    : LocalDateTime.now().minusDays(initialSyncDays);
            
            // Build query to fetch recent emails
            String query = buildQuery(syncAfter);
            
            // Fetch messages
            List<Message> messages = fetchMessages(gmailService, "me", query);
            log.info("Fetched {} messages from Gmail", messages.size());
            
            int processedCount = 0;
            int newEmailsCount = 0;
            
            // Process each message
            for (Message message : messages) {
                try {
                    // Check if already exists
                    if (emailRepository.existsByMessageId(message.getId())) {
                        log.debug("Email already exists: {}", message.getId());
                        continue;
                    }
                    
                    // Fetch full message details
                    Message fullMessage = gmailService.users().messages()
                            .get("me", message.getId())
                            .setFormat("full")
                            .execute();
                    
                    // Parse and save email
                    Email email = parseMessage(fullMessage, account);
                    emailRepository.save(email);
                    
                    // Classify email asynchronously
                    emailClassificationService.classifyEmail(email);
                    
                    newEmailsCount++;
                    processedCount++;
                    
                } catch (Exception e) {
                    log.error("Error processing message: {}", message.getId(), e);
                }
            }
            
            // Update last sync time
            account.setLastSyncAt(LocalDateTime.now());
            emailAccountRepository.save(account);
            
            log.info("Email sync completed. Processed: {}, New: {}", processedCount, newEmailsCount);
            
        } catch (Exception e) {
            log.error("Error syncing emails for account: {}", account.getEmailAddress(), e);
        }
    }
    
    /**
     * Create Gmail service with access token
     */
    private Gmail createGmailService(String accessToken) throws Exception {
        HttpTransport httpTransport = GoogleNetHttpTransport.newTrustedTransport();
        
        return new Gmail.Builder(httpTransport, JSON_FACTORY, request -> {
            request.getHeaders().setAuthorization("Bearer " + accessToken);
        })
        .setApplicationName(applicationName)
        .build();
    }
    
    /**
     * Build Gmail query
     */
    private String buildQuery(LocalDateTime after) {
        long afterTimestamp = after.atZone(ZoneId.systemDefault()).toEpochSecond();
        return "after:%d".formatted(afterTimestamp);
    }
    
    /**
     * Fetch messages from Gmail
     */
    private List<Message> fetchMessages(Gmail service, String userId, String query) throws Exception {
        List<Message> allMessages = new ArrayList<>();
        String pageToken = null;
        
        do {
            ListMessagesResponse response = service.users().messages()
                    .list(userId)
                    .setQ(query)
                    .setMaxResults((long) batchSize)
                    .setPageToken(pageToken)
                    .execute();
            
            List<Message> messages = response.getMessages();
            if (messages != null && !messages.isEmpty()) {
                allMessages.addAll(messages);
            }
            
            pageToken = response.getNextPageToken();
            
        } while (pageToken != null && allMessages.size() < batchSize);
        
        return allMessages;
    }
    
    /**
     * Parse Gmail message to Email entity
     */
    private Email parseMessage(Message message, EmailAccount account) {
        MessagePart payload = message.getPayload();
        List<MessagePartHeader> headers = payload.getHeaders();
        
        // Extract headers
        String from = getHeader(headers, "From");
        String subject = getHeader(headers, "Subject");
        String date = getHeader(headers, "Date");
        
        // Extract body
        String body = extractBody(payload);
        
        // Parse from address and name
        String fromAddress = extractEmail(from);
        String fromName = extractName(from);
        
        // Parse date
        LocalDateTime receivedAt = parseDate(message.getInternalDate());
        
        return Email.builder()
                .userId(account.getUserId())
                .emailAccountId(account.getId())
                .messageId(message.getId())
                .threadId(message.getThreadId())
                .fromAddress(fromAddress)
                .fromName(fromName)
                .subject(subject != null ? subject : "(No Subject)")
                .body(body)
                .receivedAt(receivedAt)
                .isJobRelated(false) // Will be set by classification
                .isProcessed(false)
                .build();
    }
    
    /**
     * Get header value
     */
    private String getHeader(List<MessagePartHeader> headers, String name) {
        return headers.stream()
                .filter(h -> h.getName().equalsIgnoreCase(name))
                .map(MessagePartHeader::getValue)
                .findFirst()
                .orElse(null);
    }
    
    /**
     * Extract email body - handles text/plain and text/html
     */
    private String extractBody(MessagePart part) {
        if (part.getBody() != null && part.getBody().getData() != null) {
            byte[] bodyBytes = Base64.getUrlDecoder().decode(part.getBody().getData());
            String body = new String(bodyBytes);
            
            // If it's HTML, strip basic tags for plain text
            if (part.getMimeType() != null && part.getMimeType().contains("text/html")) {
                body = stripHtmlTags(body);
            }
            
            return body;
        }
        
        if (part.getParts() != null) {
            // First try to find text/plain
            for (MessagePart subPart : part.getParts()) {
                if ("text/plain".equals(subPart.getMimeType())) {
                    String textBody = extractBody(subPart);
                    if (!textBody.isEmpty()) {
                        return textBody;
                    }
                }
            }
            
            // If no text/plain found, try text/html
            for (MessagePart subPart : part.getParts()) {
                if ("text/html".equals(subPart.getMimeType())) {
                    String htmlBody = extractBody(subPart);
                    if (!htmlBody.isEmpty()) {
                        return htmlBody;
                    }
                }
            }
            
            // Recursively check nested parts (multipart/alternative, etc.)
            for (MessagePart subPart : part.getParts()) {
                String body = extractBody(subPart);
                if (!body.isEmpty()) {
                    return body;
                }
            }
        }
        
        return "";
    }
    
    /**
     * Strip HTML tags for plain text extraction
     */
    private String stripHtmlTags(String html) {
        if (html == null || html.isEmpty()) {
            return "";
        }
        
        // Remove HTML tags
        String text = html.replaceAll("<[^>]*>", "");
        
        // Decode common HTML entities
        text = text.replace("&nbsp;", " ")
                  .replace("&amp;", "&")
                  .replace("&lt;", "<")
                  .replace("&gt;", ">")
                  .replace("&quot;", "\"")
                  .replace("&#39;", "'")
                  .replace("<br>", "\n")
                  .replace("<br/>", "\n")
                  .replace("<br />", "\n");
        
        // Clean up extra whitespace
        text = text.replaceAll("\\s+", " ").trim();
        
        return text;
    }
    
    /**
     * Extract email address from "Name <email@example.com>" format
     */
    private String extractEmail(String from) {
        if (from == null) return "";
        
        int start = from.indexOf('<');
        int end = from.indexOf('>');
        
        if (start != -1 && end != -1) {
            return from.substring(start + 1, end);
        }
        
        return from;
    }
    
    /**
     * Extract name from "Name <email@example.com>" format
     */
    private String extractName(String from) {
        if (from == null) return "";
        
        int start = from.indexOf('<');
        if (start != -1) {
            return from.substring(0, start).trim();
        }
        
        return "";
    }
    
    /**
     * Parse Gmail internal date to LocalDateTime
     */
    private LocalDateTime parseDate(Long internalDate) {
        if (internalDate == null) {
            return LocalDateTime.now();
        }
        
        return LocalDateTime.ofInstant(
                Instant.ofEpochMilli(internalDate),
                ZoneId.systemDefault()
        );
    }
}
