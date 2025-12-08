package com.jobassistant.email.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Email Account entity
 * Stores connected email accounts (Gmail OAuth)
 */
@Entity
@Table(name = "email_accounts")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailAccount {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(nullable = false, length = 50)
    private String provider; // gmail, linkedin
    
    @Column(name = "email_address", nullable = false)
    private String emailAddress;
    
    @Column(name = "access_token", columnDefinition = "TEXT")
    private String accessToken; // Encrypted
    
    @Column(name = "refresh_token", columnDefinition = "TEXT")
    private String refreshToken; // Encrypted
    
    @Column(name = "token_expiry")
    private LocalDateTime tokenExpiry;
    
    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
    
    @Column(name = "last_sync_at")
    private LocalDateTime lastSyncAt;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
