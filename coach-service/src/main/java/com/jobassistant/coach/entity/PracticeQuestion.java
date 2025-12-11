package com.jobassistant.coach.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "practice_questions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PracticeQuestion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private PracticeSession session;
    
    @Column(columnDefinition = "TEXT", nullable = false)
    private String questionText;
    
    private String difficulty; // easy, medium, hard
    
    @Column(columnDefinition = "TEXT")
    private String userAnswer;
    
    @Column(columnDefinition = "TEXT")
    private String evaluation; // AI evaluation feedback
    
    @Column(columnDefinition = "TEXT")
    private String suggestedAnswer;
    
    private Double score; // 0-10
    
    @Column(columnDefinition = "TEXT")
    private String strengths; // JSON array stored as text
    
    @Column(columnDefinition = "TEXT")
    private String weaknesses; // JSON array stored as text
    
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime askedAt;
    
    private LocalDateTime answeredAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
