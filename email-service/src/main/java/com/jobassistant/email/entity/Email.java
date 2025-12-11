package com.jobassistant.email.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Email entity
 * Stores fetched and classified emails
 */
@Entity
@Table(name = "emails", indexes = {
    @Index(name = "idx_emails_user_id", columnList = "user_id"),
    @Index(name = "idx_emails_account_id", columnList = "email_account_id"),
    @Index(name = "idx_emails_message_id", columnList = "message_id"),
    @Index(name = "idx_emails_received_at", columnList = "user_id, received_at DESC"),
    @Index(name = "idx_emails_category", columnList = "user_id, category")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Email {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "email_account_id", nullable = false)
    private Long emailAccountId;
    
    @Column(name = "message_id", nullable = false, unique = true)
    private String messageId; // Gmail message ID
    
    @Column(name = "thread_id")
    private String threadId; // Gmail thread ID
    
    @Column(name = "from_address", nullable = false)
    private String fromAddress;
    
    @Column(name = "from_name")
    private String fromName;
    
    @Column(nullable = false, length = 1000)
    private String subject;
    
    @Column(columnDefinition = "TEXT")
    private String body;
    
    @Column(name = "received_at", nullable = false)
    private LocalDateTime receivedAt;
    
    @Column(name = "is_job_related")
    @Builder.Default
    private Boolean isJobRelated = false;
    
    @Column(length = 50)
    private String category; // JD, RESUME_REQUEST, INTERVIEW, FOLLOW_UP, OFFER, REJECTION, OTHER
    
    @Column(name = "classification_confidence")
    private Double classificationConfidence;
    
    @Column(name = "extracted_data", columnDefinition = "jsonb")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    private String extractedData; // JSON string of extracted information
    
    @Column(name = "is_processed")
    @Builder.Default
    private Boolean isProcessed = false;
    
    @Column(name = "processed_at")
    private LocalDateTime processedAt;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
