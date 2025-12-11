package com.jobassistant.ai.service;

import com.jobassistant.ai.groq.service.GroqAIService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Email parsing service using Groq AI with token-optimized prompts
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailParsingService {
    
    private final GroqAIService groqAIService;
    
    /**
     * Classify if email is job-related using Groq with minimal tokens
     */
    public boolean isJobRelated(String emailSubject, String emailBody) {
        log.info("Classifying email with Groq: {}", emailSubject);
        
        try {
            // Truncate body to first 300 chars to minimize tokens
            String truncatedBody = emailBody.length() > 300 ? emailBody.substring(0, 300) : emailBody;
            
            String systemPrompt = "You are an email classifier. Respond ONLY with 'YES' or 'NO'.";
            String userPrompt = String.format(
                "Is this job/recruitment related?\nSubject: %s\nContent: %s",
                emailSubject, truncatedBody
            );
            
            String response = groqAIService.chat(systemPrompt, userPrompt, "llama-3.1-8b-instant");
            
            if (response == null || response.trim().isEmpty()) {
                log.warn("Groq returned empty response, using keyword fallback");
                return isJobRelatedByKeywords(emailSubject, emailBody);
            }
            
            boolean isJobRelated = response.trim().toUpperCase().contains("YES");
            log.info("Groq classification result: {} (response: {})", isJobRelated, response.trim());
            return isJobRelated;
            
        } catch (Exception e) {
            log.error("Groq classification failed, using keyword fallback: {}", e.getMessage());
            return isJobRelatedByKeywords(emailSubject, emailBody);
        }
    }
    
    /**
     * Fallback keyword-based job detection
     */
    private boolean isJobRelatedByKeywords(String subject, String body) {
        String combined = (subject + " " + body).toLowerCase();
        
        String[] jobKeywords = {
            "job", "interview", "hiring", "recruitment", "recruiter", "position",
            "opportunity", "application", "resume", "cv", "offer", "salary",
            "candidate", "vacancy", "employment", "career", "apply", "role",
            "shortlist", "screening", "assessment", "onboarding"
        };
        
        for (String keyword : jobKeywords) {
            if (combined.contains(keyword)) {
                log.info("Email classified as job-related by keyword: {}", keyword);
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * Categorize job-related email using Groq with minimal tokens
     */
    public String categorizeEmail(String emailSubject, String emailBody) {
        log.info("Categorizing email with Groq: {}", emailSubject);
        
        try {
            String truncatedBody = emailBody.length() > 250 ? emailBody.substring(0, 250) : emailBody;
            
            String systemPrompt = "Categorize emails. Respond with ONE word: JD, INTERVIEW, OFFER, REJECTION, RESUME_REQUEST, FOLLOW_UP, or OTHER.";
            String userPrompt = String.format(
                "Subject: %s\nBody: %s\nCategory:",
                emailSubject, truncatedBody
            );
            
            String response = groqAIService.chat(systemPrompt, userPrompt, "llama-3.1-8b-instant");
            
            if (response == null || response.trim().isEmpty()) {
                return categorizeByKeywords(emailSubject, emailBody);
            }
            
            String category = response.trim().toUpperCase()
                .replaceAll("[^A-Z_]", ""); // Remove non-alpha characters
            
            // Validate category
            Set<String> validCategories = Set.of("JD", "INTERVIEW", "OFFER", "REJECTION", 
                "RESUME_REQUEST", "FOLLOW_UP", "OTHER");
            
            if (validCategories.contains(category)) {
                log.info("Groq categorization: {}", category);
                return category;
            } else {
                log.warn("Invalid Groq category: {}, using keyword fallback", response);
                return categorizeByKeywords(emailSubject, emailBody);
            }
            
        } catch (Exception e) {
            log.error("Groq categorization failed: {}", e.getMessage());
            return categorizeByKeywords(emailSubject, emailBody);
        }
    }
    
    /**
     * Fallback keyword-based categorization
     */
    private String categorizeByKeywords(String subject, String body) {
        String combined = (subject + " " + body).toLowerCase();
        
        if (combined.contains("interview") || combined.contains("schedule") || combined.contains("meeting")) {
            return "INTERVIEW";
        }
        if (combined.contains("offer") || combined.contains("congratulations") || combined.contains("pleased to offer")) {
            return "OFFER";
        }
        if (combined.contains("reject") || combined.contains("unfortunately") || 
            combined.contains("not selected") || combined.contains("regret")) {
            return "REJECTION";
        }
        if (combined.contains("resume") || combined.contains("cv") || 
            combined.contains("send us") || combined.contains("provide")) {
            return "RESUME_REQUEST";
        }
        if (combined.contains("position") || combined.contains("opening") || 
            combined.contains("opportunity") || combined.contains("role")) {
            return "JD";
        }
        if (combined.contains("follow") || combined.contains("checking in") || combined.contains("status")) {
            return "FOLLOW_UP";
        }
        
        return "OTHER";
    }
    
    /**
     * Extract email insights using Groq - sentiment, priority, key points
     */
    public Map<String, Object> extractEmailInsights(String emailSubject, String emailBody, String category) {
        log.info("Extracting insights with Groq for: {}", emailSubject);
        
        try {
            // Truncate body to 400 chars max
            String truncatedBody = emailBody.length() > 400 ? emailBody.substring(0, 400) : emailBody;
            
            String systemPrompt = "Analyze job email and provide actionable insights in exact format:\n" +
                "SENTIMENT: positive|negative|neutral\n" +
                "PRIORITY: 1-5 (5=urgent)\n" +
                "COMPANY: company name or -\n" +
                "ROLE: job title or -\n" +
                "LOCATION: location or -\n" +
                "CTC: salary/package or -\n" +
                "DATE: interview/deadline date or -\n" +
                "ACTIONS: specific action steps separated by semicolons (e.g., Submit resume by Friday; Research company; Prepare for technical round)";
            
            String userPrompt = String.format(
                "Subject: %s\nBody: %s\nCategory: %s\n\nProvide specific, actionable steps based on email content.",
                emailSubject, truncatedBody, category
            );
            
            String response = groqAIService.chat(systemPrompt, userPrompt, "llama-3.1-8b-instant");
            
            if (response == null || response.trim().isEmpty()) {
                return extractInsightsFallback(emailSubject, emailBody, category);
            }
            
            return parseInsightsResponse(response, category);
            
        } catch (Exception e) {
            log.error("Groq insights extraction failed: {}", e.getMessage());
            return extractInsightsFallback(emailSubject, emailBody, category);
        }
    }
    
    /**
     * Parse Groq insights response
     */
    private Map<String, Object> parseInsightsResponse(String response, String category) {
        Map<String, Object> insights = new HashMap<>();
        
        // Parse sentiment
        String sentiment = extractField(response, "SENTIMENT:", "neutral");
        insights.put("sentiment", sentiment.toLowerCase());
        
        // Parse priority
        String priorityStr = extractField(response, "PRIORITY:", "3");
        int priority = parsePriority(priorityStr);
        insights.put("priority", priority);
        
        // Parse key points
        Map<String, String> keyPoints = new HashMap<>();
        keyPoints.put("company", extractField(response, "COMPANY:", null));
        keyPoints.put("role", extractField(response, "ROLE:", null));
        keyPoints.put("location", extractField(response, "LOCATION:", null));
        keyPoints.put("ctc", extractField(response, "CTC:", null));
        keyPoints.put("interviewDate", extractField(response, "DATE:", null));
        insights.put("keyPoints", keyPoints);
        
        // Parse suggested actions
        String actionsStr = extractField(response, "ACTIONS:", "");
        List<String> actions = parseActions(actionsStr, category);
        insights.put("suggestedActions", actions);
        
        insights.put("category", category);
        
        return insights;
    }
    
    /**
     * Extract field from response
     */
    private String extractField(String response, String fieldName, String defaultValue) {
        Pattern pattern = Pattern.compile(fieldName + "\\s*([^\n]+)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(response);
        if (matcher.find()) {
            String value = matcher.group(1).trim();
            return value.isEmpty() || value.equalsIgnoreCase("null") || value.equals("-") ? defaultValue : value;
        }
        return defaultValue;
    }
    
    /**
     * Parse priority value
     */
    private int parsePriority(String priorityStr) {
        try {
            int priority = Integer.parseInt(priorityStr.replaceAll("[^0-9]", ""));
            return Math.max(1, Math.min(5, priority)); // Clamp 1-5
        } catch (Exception e) {
            return 3; // Default
        }
    }
    
    /**
     * Parse actions from string
     */
    private List<String> parseActions(String actionsStr, String category) {
        List<String> actions = new ArrayList<>();
        
        if (actionsStr != null && !actionsStr.isEmpty() && !actionsStr.equals("-")) {
            String[] parts = actionsStr.split(";");
            for (String action : parts) {
                String trimmed = action.trim();
                if (!trimmed.isEmpty()) {
                    actions.add(trimmed);
                }
            }
        }
        
        // Add default actions based on category if empty
        if (actions.isEmpty()) {
            actions.addAll(getDefaultActions(category));
        }
        
        return actions;
    }
    
    /**
     * Get default actions based on category
     */
    private List<String> getDefaultActions(String category) {
        return switch (category) {
            case "INTERVIEW" -> List.of("Confirm interview availability", "Research company and role", "Prepare answers for common questions", "Plan travel/setup");
            case "OFFER" -> List.of("Review offer letter carefully", "Compare with market standards", "Negotiate if needed", "Request clarifications", "Accept or decline by deadline");
            case "REJECTION" -> List.of("Request feedback for improvement", "Update application tracker", "Continue job search", "Stay connected with recruiter");
            case "JD" -> List.of("Analyze job requirements", "Match your skills to JD", "Tailor resume for this role", "Research company culture", "Apply if suitable");
            case "RESUME_REQUEST" -> List.of("Update resume with recent projects", "Tailor to job requirements", "Prepare portfolio/work samples", "Send by requested deadline");
            case "FOLLOW_UP" -> List.of("Respond within 24 hours", "Provide requested information", "Express continued interest", "Ask about next steps");
            case "ASSESSMENT" -> List.of("Review test details", "Practice similar problems", "Prepare coding environment", "Complete by deadline");
            default -> List.of("Review email carefully", "Note any deadlines", "Take appropriate action", "Respond if required");
        };
    }
    
    /**
     * Fallback insights extraction using keywords
     */
    private Map<String, Object> extractInsightsFallback(String subject, String body, String category) {
        Map<String, Object> insights = new HashMap<>();
        
        String combined = (subject + " " + body).toLowerCase();
        
        // Determine sentiment
        String sentiment = "neutral";
        if (combined.contains("congratulations") || combined.contains("selected") || 
            combined.contains("pleased") || combined.contains("excited")) {
            sentiment = "positive";
        } else if (combined.contains("unfortunately") || combined.contains("reject") || 
                   combined.contains("regret") || combined.contains("unable")) {
            sentiment = "negative";
        }
        insights.put("sentiment", sentiment);
        
        // Determine priority
        int priority = 3;
        if (combined.contains("urgent") || combined.contains("asap") || combined.contains("immediate")) {
            priority = 5;
        } else if (category.equals("OFFER") || category.equals("INTERVIEW")) {
            priority = 5;
        } else if (category.equals("REJECTION")) {
            priority = 2;
        }
        insights.put("priority", priority);
        
        // Extract basic key points
        Map<String, String> keyPoints = new HashMap<>();
        keyPoints.put("company", extractCompanyName(body));
        keyPoints.put("role", extractRole(body));
        insights.put("keyPoints", keyPoints);
        
        insights.put("suggestedActions", getDefaultActions(category));
        insights.put("category", category);
        
        return insights;
    }
    
    private String extractCompanyName(String body) {
        // Simple extraction - look for common patterns
        Pattern pattern = Pattern.compile("(?:at|with|for)\\s+([A-Z][a-zA-Z\\s&]{2,30})(?:,|\\.|\\s)", Pattern.MULTILINE);
        Matcher matcher = pattern.matcher(body);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return null;
    }
    
    private String extractRole(String body) {
        // Simple extraction - look for role keywords
        String[] roleKeywords = {"position", "role", "opportunity", "opening"};
        for (String keyword : roleKeywords) {
            Pattern pattern = Pattern.compile(keyword + "\\s+(?:of|for|as)?\\s+([A-Z][a-zA-Z\\s]{2,40})", Pattern.CASE_INSENSITIVE);
            Matcher matcher = pattern.matcher(body);
            if (matcher.find()) {
                return matcher.group(1).trim();
            }
        }
        return null;
    }
    
    /**
     * Extract structured information from email (legacy method)
     */
    public Map<String, Object> extractEmailData(String emailSubject, String emailBody) {
        log.info("Extracting data from email: {}", emailSubject);
        String category = categorizeEmail(emailSubject, emailBody);
        return extractEmailInsights(emailSubject, emailBody, category);
    }
    
    /**
     * Generate AI reply for email using Groq
     */
    public String generateReply(String emailSubject, String emailBody, String category) {
        log.info("Generating reply with Groq for: {}", emailSubject);
        
        try {
            String truncatedBody = emailBody.length() > 300 ? emailBody.substring(0, 300) : emailBody;
            
            String systemPrompt = "Generate professional, concise email replies for job-related emails. " +
                "Keep responses brief (2-3 sentences), polite, and action-oriented.";
            
            String userPrompt = String.format(
                "Reply to:\nSubject: %s\nBody: %s\nCategory: %s\nReply:",
                emailSubject, truncatedBody, category
            );
            
            String response = groqAIService.chat(systemPrompt, userPrompt, "llama-3.1-8b-instant");
            
            if (response == null || response.trim().isEmpty()) {
                return generateReplyFallback(category);
            }
            
            return response.trim();
            
        } catch (Exception e) {
            log.error("Groq reply generation failed: {}", e.getMessage());
            return generateReplyFallback(category);
        }
    }
    
    /**
     * Fallback reply templates
     */
    private String generateReplyFallback(String category) {
        return switch (category) {
            case "INTERVIEW" -> "Thank you for the interview invitation. I'm excited about this opportunity and would be happy to schedule a time that works for both of us. Please let me know your available time slots.";
            case "OFFER" -> "Thank you for the job offer. I'm excited about this opportunity and would like to review the details carefully. Could we schedule a time to discuss the offer in detail?";
            case "JD" -> "Thank you for sharing this opportunity. I'm interested in learning more about the position. I've attached my updated resume for your review. Looking forward to hearing from you.";
            case "RESUME_REQUEST" -> "Thank you for your interest. I've attached my updated resume and portfolio for your review. Please let me know if you need any additional information.";
            case "FOLLOW_UP" -> "Thank you for following up. I remain very interested in this opportunity and am happy to provide any additional information you may need.";
            default -> "Thank you for reaching out. I'm interested in learning more about this opportunity. Looking forward to our conversation.";
        };
    }
}
