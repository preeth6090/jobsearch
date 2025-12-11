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
@Table(name = "resumes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Resume {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private Long userId;
    
    @Column(nullable = false)
    private String fileName;
    
    @Column(nullable = false)
    private String filePath;
    
    @Column(nullable = false)
    private String fileType; // pdf, doc, docx
    
    @Column(columnDefinition = "TEXT")
    private String parsedContent;
    
    @Column(columnDefinition = "TEXT")
    private String skills; // JSON array stored as text
    
    private Integer experienceYears;
    
    @Column(columnDefinition = "TEXT")
    private String education; // JSON array stored as text
    
    @Column(columnDefinition = "TEXT")
    private String projects; // JSON array stored as text
    
    @Column(columnDefinition = "TEXT")
    private String certifications; // JSON array stored as text
    
    @Builder.Default
    private Boolean isPrimary = false;
    
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime uploadedAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
