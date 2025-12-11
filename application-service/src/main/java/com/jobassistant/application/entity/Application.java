package com.jobassistant.application.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Application {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", nullable = false)
    private Long userId;
    
    @Column(name = "job_opportunity_id")
    private Long jobOpportunityId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_opportunity_id", insertable = false, updatable = false)
    private JobOpportunity jobOpportunity;
    
    @Column(name = "company_id")
    private Long companyId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", insertable = false, updatable = false)
    private Company company;
    
    @Column(nullable = false, length = 50)
    private String status; // saved, applied, screening, technical, managerial, hr, offer, rejected
    
    @Column(name = "applied_date")
    private LocalDate appliedDate;
    
    @Column(name = "recruiter_name", length = 255)
    private String recruiterName;
    
    @Column(name = "recruiter_email", length = 255)
    private String recruiterEmail;
    
    @Column(name = "recruiter_phone", length = 50)
    private String recruiterPhone;
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Interaction> interactions = new ArrayList<>();
    
    @OneToMany(mappedBy = "application", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<Interview> interviews = new ArrayList<>();
}
