package com.jobassistant.coach.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.coach.dto.ResumeDTO;
import com.jobassistant.coach.dto.ResumeParseResponse;
import com.jobassistant.coach.dto.ResumeUploadResponse;
import com.jobassistant.coach.entity.Resume;
import com.jobassistant.coach.exception.ResourceNotFoundException;
import com.jobassistant.coach.repository.ResumeRepository;
import com.jobassistant.coach.util.DocumentParser;
import com.jobassistant.coach.util.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {
    
    private final ResumeRepository resumeRepository;
    private final FileStorageService fileStorageService;
    private final DocumentParser documentParser;
    private final AiServiceClient aiServiceClient;
    private final ObjectMapper objectMapper;
    
    /**
     * Upload resume file
     */
    @Transactional
    public ResumeUploadResponse uploadResume(MultipartFile file, Long userId, boolean isPrimary) {
        log.info("Uploading resume for user: {}", userId);
        
        // Store file
        String storedFileName = fileStorageService.storeFile(file);
        String filePath = fileStorageService.getFilePath(storedFileName).toString();
        
        // If this resume is set as primary, unset other primary resumes
        if (isPrimary) {
            resumeRepository.unsetAllPrimaryResumes(userId);
        }
        
        // Create Resume entity
        Resume resume = Resume.builder()
                .userId(userId)
                .fileName(file.getOriginalFilename())
                .filePath(filePath)
                .fileType(file.getContentType())
                .isPrimary(isPrimary)
                .uploadedAt(LocalDateTime.now())
                .build();
        
        Resume savedResume = resumeRepository.save(resume);
        
        // Trigger async parsing
        parseResumeAsync(savedResume.getId(), userId);
        
        return ResumeUploadResponse.builder()
                .id(savedResume.getId())
                .fileName(savedResume.getFileName())
                .fileType(savedResume.getFileType())
                .fileSize(file.getSize())
                .message("Resume uploaded successfully. Parsing in progress...")
                .isParsed(false)
                .build();
    }
    
    /**
     * Parse resume asynchronously
     */
    @Async
    public void parseResumeAsync(Long resumeId, Long userId) {
        try {
            log.info("Starting async resume parsing for resumeId: {}", resumeId);
            
            Resume resume = resumeRepository.findByIdAndUserId(resumeId, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + resumeId));
            
            // Extract text from document
            File file = fileStorageService.getFilePath(resume.getFilePath()).toFile();
            String extractedText = documentParser.extractText(file, resume.getFileType());
            
            // Call AI service to parse resume
            ResumeParseResponse parseResponse = aiServiceClient.parseResume(extractedText);
            
            // Update resume with parsed data
            resume.setParsedContent(parseResponse.getSummary());
            resume.setSkills(convertListToJson(parseResponse.getSkills()));
            resume.setExperienceYears(parseResponse.getExperienceYears());
            resume.setEducation(convertToJson(parseResponse.getEducation()));
            resume.setProjects(convertToJson(parseResponse.getProjects()));
            resume.setCertifications(convertListToJson(parseResponse.getCertifications()));
            resume.setUpdatedAt(LocalDateTime.now());
            
            resumeRepository.save(resume);
            
            log.info("Resume parsing completed successfully for resumeId: {}", resumeId);
            
        } catch (Exception e) {
            log.error("Error parsing resume asynchronously for resumeId: {}", resumeId, e);
            // Note: In production, you might want to update resume status to indicate parsing failure
        }
    }
    
    /**
     * Get all resumes for a user
     */
    public Page<ResumeDTO> getUserResumes(Long userId, Pageable pageable) {
        return resumeRepository.findByUserId(userId, pageable)
                .map(this::convertToDTO);
    }
    
    /**
     * Get primary resume for a user
     */
    public Optional<ResumeDTO> getPrimaryResume(Long userId) {
        return resumeRepository.findByUserIdAndIsPrimaryTrue(userId)
                .map(this::convertToDTO);
    }
    
    /**
     * Get resume by ID
     */
    public ResumeDTO getResumeById(Long id, Long userId) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        return convertToDTO(resume);
    }
    
    /**
     * Set resume as primary
     */
    @Transactional
    public ResumeDTO setPrimaryResume(Long id, Long userId) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        
        // Unset all primary resumes for this user
        resumeRepository.unsetAllPrimaryResumes(userId);
        
        // Set this resume as primary
        resume.setIsPrimary(true);
        Resume savedResume = resumeRepository.save(resume);
        
        return convertToDTO(savedResume);
    }
    
    /**
     * Delete resume
     */
    @Transactional
    public void deleteResume(Long id, Long userId) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        
        // Delete file from storage
        String fileName = fileStorageService.getFilePath(resume.getFilePath()).getFileName().toString();
        fileStorageService.deleteFile(fileName);
        
        // Delete from database
        resumeRepository.deleteByIdAndUserId(id, userId);
        
        log.info("Deleted resume {} for user {}", id, userId);
    }
    
    /**
     * Update resume parsed content and metadata
     */
    @Transactional
    public ResumeDTO updateParsedContent(Long id, Long userId, String parsedContent, 
                                         List<String> skills, Integer experienceYears,
                                         List<Map<String, Object>> education, 
                                         List<Map<String, Object>> projects,
                                         List<String> certifications) {
        Resume resume = resumeRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
        
        resume.setParsedContent(parsedContent);
        resume.setSkills(convertListToJson(skills));
        resume.setExperienceYears(experienceYears);
        resume.setEducation(convertToJson(education));
        resume.setProjects(convertToJson(projects));
        resume.setCertifications(convertListToJson(certifications));
        resume.setUpdatedAt(LocalDateTime.now());
        
        Resume savedResume = resumeRepository.save(resume);
        return convertToDTO(savedResume);
    }
    
    /**
     * Convert Resume entity to DTO
     */
    private ResumeDTO convertToDTO(Resume resume) {
        return ResumeDTO.builder()
                .id(resume.getId())
                .fileName(resume.getFileName())
                .fileType(resume.getFileType())
                .parsedContent(resume.getParsedContent())
                .skills(parseJsonToList(resume.getSkills()))
                .experienceYears(resume.getExperienceYears())
                .education(parseJsonToMapList(resume.getEducation()))
                .projects(parseJsonToMapList(resume.getProjects()))
                .certifications(parseJsonToList(resume.getCertifications()))
                .isPrimary(resume.getIsPrimary())
                .uploadedAt(resume.getUploadedAt())
                .updatedAt(resume.getUpdatedAt())
                .build();
    }
    
    /**
     * Parse JSON string to List<String>
     */
    private List<String> parseJsonToList(String json) {
        if (json == null || json.isEmpty()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            log.error("Error parsing JSON to list: {}", e.getMessage());
            return List.of();
        }
    }
    
    /**
     * Parse JSON string to List<Map<String, Object>>
     */
    private List<Map<String, Object>> parseJsonToMapList(String json) {
        if (json == null || json.isEmpty()) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {});
        } catch (JsonProcessingException e) {
            log.error("Error parsing JSON to map list: {}", e.getMessage());
            return List.of();
        }
    }
    
    /**
     * Convert List to JSON string
     */
    private String convertListToJson(List<String> list) {
        if (list == null || list.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(list);
        } catch (JsonProcessingException e) {
            log.error("Error converting list to JSON: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Convert object to JSON string
     */
    private String convertToJson(Object obj) {
        if (obj == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (JsonProcessingException e) {
            log.error("Error converting object to JSON: {}", e.getMessage());
            return null;
        }
    }
}
