package com.jobassistant.email.service;

import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.gmail.Gmail;
import com.google.api.services.gmail.model.Message;
import com.jobassistant.common.exception.BusinessException;
import com.jobassistant.email.entity.EmailAccount;
import com.jobassistant.email.repository.EmailAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.mail.MessagingException;
import javax.mail.Session;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeBodyPart;
import javax.mail.internet.MimeMessage;
import javax.mail.internet.MimeMultipart;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Base64;
import java.util.Properties;

/**
 * Gmail Send Service
 * Handles sending emails through Gmail API
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GmailSendService {
    
    private final GmailOAuthService gmailOAuthService;
    private final EmailAccountRepository emailAccountRepository;
    
    private static final JsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();
    private HttpTransport httpTransport;
    
    /**
     * Initialize HTTP transport
     */
    private HttpTransport getHttpTransport() {
        if (httpTransport == null) {
            try {
                httpTransport = GoogleNetHttpTransport.newTrustedTransport();
            } catch (Exception e) {
                throw new RuntimeException("Failed to create HTTP transport", e);
            }
        }
        return httpTransport;
    }
    
    /**
     * Send email via Gmail
     */
    public Message sendEmail(
            Long userId,
            String to,
            String cc,
            String bcc,
            String subject,
            String body,
            MultipartFile[] attachments,
            String inReplyTo
    ) {
        log.info("Sending email from user {} to {}", userId, to);
        
        try {
            // Get user's connected Gmail account
            EmailAccount account = emailAccountRepository.findByUserId(userId)
                    .stream()
                    .filter(EmailAccount::getIsActive)
                    .findFirst()
                    .orElseThrow(() -> new BusinessException("NO_EMAIL_ACCOUNT", 
                            "No connected email account found"));
            
            // Get valid access token
            String accessToken = gmailOAuthService.getValidAccessToken(userId);
            
            // Create Gmail service
            Gmail gmail = createGmailService(accessToken);
            
            // Create email message
            MimeMessage mimeMessage = createEmailMessage(
                    account.getEmailAddress(),
                    to,
                    cc,
                    bcc,
                    subject,
                    body,
                    attachments,
                    inReplyTo
            );
            
            // Convert to Gmail Message
            Message message = createMessageWithEmail(mimeMessage);
            
            // Send message
            Message sentMessage = gmail.users().messages().send("me", message).execute();
            
            log.info("Email sent successfully. Message ID: {}", sentMessage.getId());
            return sentMessage;
            
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("Failed to send email", e);
            throw new BusinessException("EMAIL_SEND_ERROR", 
                    "Failed to send email: " + e.getMessage());
        }
    }
    
    /**
     * Create Gmail service with access token
     */
    private Gmail createGmailService(String accessToken) {
        return new Gmail.Builder(
                getHttpTransport(),
                JSON_FACTORY,
                request -> request.getHeaders().setAuthorization("Bearer " + accessToken)
        )
        .setApplicationName("Job Search Assistant")
        .build();
    }
    
    /**
     * Create MIME email message
     */
    private MimeMessage createEmailMessage(
            String from,
            String to,
            String cc,
            String bcc,
            String subject,
            String body,
            MultipartFile[] attachments,
            String inReplyTo
    ) throws MessagingException, IOException {
        
        Properties props = new Properties();
        Session session = Session.getDefaultInstance(props, null);
        
        MimeMessage email = new MimeMessage(session);
        
        // Set headers
        email.setFrom(new InternetAddress(from));
        email.addRecipient(javax.mail.Message.RecipientType.TO, new InternetAddress(to));
        
        if (cc != null && !cc.trim().isEmpty()) {
            for (String ccEmail : cc.split(",")) {
                email.addRecipient(javax.mail.Message.RecipientType.CC, 
                        new InternetAddress(ccEmail.trim()));
            }
        }
        
        if (bcc != null && !bcc.trim().isEmpty()) {
            for (String bccEmail : bcc.split(",")) {
                email.addRecipient(javax.mail.Message.RecipientType.BCC, 
                        new InternetAddress(bccEmail.trim()));
            }
        }
        
        email.setSubject(subject);
        
        // Handle reply-to header
        if (inReplyTo != null && !inReplyTo.trim().isEmpty()) {
            email.setHeader("In-Reply-To", inReplyTo);
            email.setHeader("References", inReplyTo);
        }
        
        // Create multipart message
        MimeMultipart multipart = new MimeMultipart();
        
        // Add body
        MimeBodyPart textPart = new MimeBodyPart();
        textPart.setContent(body, "text/html; charset=utf-8");
        multipart.addBodyPart(textPart);
        
        // Add attachments
        if (attachments != null && attachments.length > 0) {
            for (MultipartFile file : attachments) {
                MimeBodyPart attachmentPart = new MimeBodyPart();
                attachmentPart.setDataHandler(
                        new javax.activation.DataHandler(
                                new javax.activation.DataSource() {
                                    @Override
                                    public java.io.InputStream getInputStream() throws IOException {
                                        return file.getInputStream();
                                    }
                                    
                                    @Override
                                    public java.io.OutputStream getOutputStream() {
                                        throw new UnsupportedOperationException();
                                    }
                                    
                                    @Override
                                    public String getContentType() {
                                        return file.getContentType();
                                    }
                                    
                                    @Override
                                    public String getName() {
                                        return file.getOriginalFilename();
                                    }
                                }
                        )
                );
                attachmentPart.setFileName(file.getOriginalFilename());
                multipart.addBodyPart(attachmentPart);
            }
        }
        
        email.setContent(multipart);
        
        return email;
    }
    
    /**
     * Convert MimeMessage to Gmail Message
     */
    private Message createMessageWithEmail(MimeMessage emailContent) throws MessagingException, IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        emailContent.writeTo(buffer);
        byte[] bytes = buffer.toByteArray();
        String encodedEmail = Base64.getUrlEncoder().encodeToString(bytes);
        
        Message message = new Message();
        message.setRaw(encodedEmail);
        return message;
    }
}
