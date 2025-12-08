package com.jobassistant.ai.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * Email parsing service using AI
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailParsingService {
    
    private final GeminiService geminiService;
    
    /**
     * Classify if email is job-related
     */
    public boolean isJobRelated(String emailSubject, String emailBody) {
        log.info("Classifying email: {}", emailSubject);
        
        String prompt = String.format("""
                Analyze this email and determine if it's related to job searching, recruitment, or career opportunities.
                
                Subject: %s
                Body: %s
                
                Respond with only 'true' or 'false'.
                """, emailSubject, emailBody);
        
        String response = geminiService.generateContent(prompt).trim().toLowerCase();
        return response.contains("true");
    }
    
    /**
     * Categorize job-related email
     */
    public String categorizeEmail(String emailSubject, String emailBody) {
        log.info("Categorizing email: {}", emailSubject);
        
        String prompt = String.format("""
                Categorize this job-related email into one of these categories:
                - JD (Job Description / Opportunity)
                - RESUME_REQUEST (Recruiter asking for resume/details)
                - INTERVIEW (Interview invitation or schedule)
                - FOLLOW_UP (Follow-up from recruiter)
                - OFFER (Job offer)
                - REJECTION (Application rejected)
                - OTHER
                
                Subject: %s
                Body: %s
                
                Respond with only the category name in uppercase.
                """, emailSubject, emailBody);
        
        return geminiService.generateContent(prompt).trim().toUpperCase();
    }
    
    /**
     * Extract structured information from email
     */
    public Map<String, Object> extractEmailData(String emailSubject, String emailBody) {
        log.info("Extracting data from email: {}", emailSubject);
        
        String prompt = String.format("""
                Extract the following information from this job-related email and return as JSON:
                {
                  "company": "company name",
                  "role": "job role/position",
                  "location": "job location",
                  "ctc": "salary/CTC if mentioned",
                  "interviewDate": "interview date/time if mentioned",
                  "recruiterName": "recruiter name",
                  "recruiterEmail": "recruiter email",
                  "requiredActions": ["list of actions needed from candidate"]
                }
                
                If any field is not found, use null.
                
                Subject: %s
                Body: %s
                
                Return only valid JSON, no additional text.
                """, emailSubject, emailBody);
        
        Map<String, Object> data = geminiService.generateStructuredContent(prompt);
        return data != null ? data : new HashMap<>();
    }
    
    /**
     * Generate AI reply for email
     */
    public String generateReply(String emailSubject, String emailBody, String context) {
        log.info("Generating reply for email: {}", emailSubject);
        
        String prompt = String.format("""
                Generate a professional email reply for this job-related email.
                
                Original Email Subject: %s
                Original Email Body: %s
                
                Context: %s
                
                Generate a polite, professional reply. Keep it concise and friendly.
                """, emailSubject, emailBody, context);
        
        return geminiService.generateContent(prompt);
    }
}
