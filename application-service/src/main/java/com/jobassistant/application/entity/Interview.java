package com.jobassistant.application.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Interview {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "application_id")
    private Long applicationId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", insertable = false, updatable = false)
    private Application application;
    
    @Column(name = "interview_type", length = 50)
    private String interviewType; // screening, technical, managerial, hr, other
    
    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;
    
    @Column(name = "duration_minutes")
    private Integer durationMinutes;
    
    @Column(length = 50)
    private String mode; // phone, video, in-person
    
    @Column(name = "meeting_link", length = 500)
    private String meetingLink;
    
    @Column(name = "interviewer_name", length = 255)
    private String interviewerName;
    
    @Column(name = "interviewer_email", length = 255)
    private String interviewerEmail;
    
    @Column(length = 50)
    private String status; // scheduled, completed, cancelled
    
    @Column(columnDefinition = "TEXT")
    private String feedback;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
