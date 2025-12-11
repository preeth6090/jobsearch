package com.jobassistant.application.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "job_opportunities")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobOpportunity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "company_id")
    private Long companyId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", insertable = false, updatable = false)
    private Company company;
    
    @Column(nullable = false, length = 255)
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(length = 255)
    private String location;
    
    @Column(name = "job_type", length = 50)
    private String jobType;
    
    @Column(name = "ctc_min", precision = 12, scale = 2)
    private BigDecimal ctcMin;
    
    @Column(name = "ctc_max", precision = 12, scale = 2)
    private BigDecimal ctcMax;
    
    @Column(name = "skills_required", columnDefinition = "TEXT[]")
    private String[] skillsRequired;
    
    @Column(name = "experience_required", length = 50)
    private String experienceRequired;
    
    @Column(name = "jd_url", length = 500)
    private String jdUrl;
    
    @Column(name = "match_score")
    private Integer matchScore;
    
    @Column(length = 100)
    private String source;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "jobOpportunity", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Application> applications = new ArrayList<>();
}
