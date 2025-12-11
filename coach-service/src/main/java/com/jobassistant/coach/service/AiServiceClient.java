package com.jobassistant.coach.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.coach.dto.ResumeParseRequest;
import com.jobassistant.coach.dto.ResumeParseResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiServiceClient {
    
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;
    
    @Value("${ai-service.base-url}")
    private String aiServiceBaseUrl;
    
    @Value("${ai-service.endpoints.parse-resume}")
    private String parseResumeEndpoint;
    
    @Value("${ai-service.endpoints.generate-questions}")
    private String generateQuestionsEndpoint;
    
    @Value("${ai-service.endpoints.evaluate-answer}")
    private String evaluateAnswerEndpoint;
    
    @Value("${ai-service.endpoints.analyze-skills}")
    private String analyzeSkillsEndpoint;
    
    /**
     * Parse resume text and extract structured information
     */
    public ResumeParseResponse parseResume(String resumeText) {
        log.info("Calling AI service to parse resume (text length: {} chars)", resumeText.length());
        
        try {
            String prompt = buildResumeParsePrompt(resumeText);
            String response = callAiService(prompt);
            
            return parseResumeParseResponse(response);
            
        } catch (Exception e) {
            log.error("Error parsing resume with AI service", e);
            throw new RuntimeException("Failed to parse resume", e);
        }
    }
    
    /**
     * Generate interview practice questions
     */
    public List<Map<String, Object>> generateQuestions(String topic, String difficulty, int count) {
        log.info("Generating {} {} questions for topic: {}", count, difficulty, topic);
        
        try {
            String prompt = buildQuestionGenerationPrompt(topic, difficulty, count);
            String response = callAiService(prompt);
            
            return parseQuestionResponse(response);
            
        } catch (Exception e) {
            log.error("Error generating questions with AI service", e);
            throw new RuntimeException("Failed to generate questions", e);
        }
    }
    
    /**
     * Evaluate user's answer to a practice question
     */
    public Map<String, Object> evaluateAnswer(String question, String userAnswer, String difficulty) {
        log.info("Evaluating answer for question (difficulty: {})", difficulty);
        
        try {
            String prompt = buildAnswerEvaluationPrompt(question, userAnswer, difficulty);
            String response = callAiService(prompt);
            
            return parseEvaluationResponse(response);
            
        } catch (Exception e) {
            log.error("Error evaluating answer with AI service", e);
            throw new RuntimeException("Failed to evaluate answer", e);
        }
    }
    
    /**
     * Analyze skills based on practice session results
     */
    public Map<String, Object> analyzeSkills(List<Map<String, Object>> sessionResults) {
        log.info("Analyzing skills from {} practice sessions", sessionResults.size());
        
        try {
            String prompt = buildSkillAnalysisPrompt(sessionResults);
            String response = callAiService(prompt);
            
            return parseSkillAnalysisResponse(response);
            
        } catch (Exception e) {
            log.error("Error analyzing skills with AI service", e);
            throw new RuntimeException("Failed to analyze skills", e);
        }
    }
    
    /**
     * Call AI service with generic prompt
     */
    private String callAiService(String prompt) {
        WebClient webClient = webClientBuilder
                .baseUrl(aiServiceBaseUrl)
                .build();
        
        Map<String, String> request = Map.of("prompt", prompt);
        
        return webClient.post()
                .uri("/ai/generate")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(String.class)
                .timeout(Duration.ofSeconds(30))
                .block();
    }
    
    /**
     * Build prompt for resume parsing
     */
    private String buildResumeParsePrompt(String resumeText) {
        return """
                Parse the following resume and extract structured information in JSON format.
                Extract: skills (array), experienceYears (number), education (array of objects with degree, institution, year),
                projects (array of objects with name, description, technologies), certifications (array of strings),
                and summary (string).
                
                Resume:
                %s
                
                Return ONLY valid JSON in this format:
                {
                  "skills": ["skill1", "skill2"],
                  "experienceYears": 5,
                  "education": [{"degree": "BS Computer Science", "institution": "University", "year": 2020}],
                  "projects": [{"name": "Project", "description": "Description", "technologies": ["tech1"]}],
                  "certifications": ["cert1", "cert2"],
                  "summary": "Brief professional summary"
                }
                """.formatted(resumeText);
    }
    
    /**
     * Build prompt for question generation
     */
    private String buildQuestionGenerationPrompt(String topic, String difficulty, int count) {
        return """
                Generate %d interview practice questions about %s at %s difficulty level.
                
                Return ONLY valid JSON array in this format:
                [
                  {
                    "question": "Question text",
                    "difficulty": "%s",
                    "suggestedAnswer": "Brief suggested answer"
                  }
                ]
                """.formatted(count, topic, difficulty, difficulty);
    }
    
    /**
     * Build prompt for answer evaluation
     */
    private String buildAnswerEvaluationPrompt(String question, String userAnswer, String difficulty) {
        return """
                Evaluate the following answer to an interview question.
                
                Question: %s
                Difficulty: %s
                User's Answer: %s
                
                Return ONLY valid JSON in this format:
                {
                  "score": 8,
                  "evaluation": "Detailed evaluation feedback",
                  "suggestedAnswer": "Improved answer",
                  "strengths": ["strength1", "strength2"],
                  "weaknesses": ["weakness1", "weakness2"]
                }
                
                Score should be 0-10. Provide constructive feedback.
                """.formatted(question, difficulty, userAnswer);
    }
    
    /**
     * Build prompt for skill analysis
     */
    private String buildSkillAnalysisPrompt(List<Map<String, Object>> sessionResults) {
        try {
            String resultsJson = objectMapper.writeValueAsString(sessionResults);
            return """
                    Analyze the following practice session results and provide insights.
                    
                    Session Results:
                    %s
                    
                    Return ONLY valid JSON in this format:
                    {
                      "overallScore": 7.5,
                      "strengths": ["strength1", "strength2"],
                      "weaknesses": ["weakness1", "weakness2"],
                      "recommendations": ["recommendation1", "recommendation2"],
                      "topicPerformance": {"topic1": 8.0, "topic2": 6.5}
                    }
                    """.formatted(resultsJson);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize session results", e);
        }
    }
    
    /**
     * Parse resume parse response
     */
    private ResumeParseResponse parseResumeParseResponse(String response) {
        try {
            // Clean response (remove markdown code blocks if present)
            String cleaned = cleanJsonResponse(response);
            Map<String, Object> data = objectMapper.readValue(cleaned, new TypeReference<Map<String, Object>>() {});
            
            return ResumeParseResponse.builder()
                    .skills((List<String>) data.get("skills"))
                    .experienceYears(data.get("experienceYears") != null ? 
                            Integer.valueOf(data.get("experienceYears").toString()) : null)
                    .education((List<Map<String, Object>>) data.get("education"))
                    .projects((List<Map<String, Object>>) data.get("projects"))
                    .certifications((List<String>) data.get("certifications"))
                    .summary((String) data.get("summary"))
                    .build();
        } catch (Exception e) {
            log.error("Error parsing resume parse response: {}", response, e);
            throw new RuntimeException("Failed to parse AI response", e);
        }
    }
    
    /**
     * Parse question generation response
     */
    private List<Map<String, Object>> parseQuestionResponse(String response) {
        try {
            String cleaned = cleanJsonResponse(response);
            return objectMapper.readValue(cleaned, new TypeReference<List<Map<String, Object>>>() {});
        } catch (Exception e) {
            log.error("Error parsing question response: {}", response, e);
            throw new RuntimeException("Failed to parse questions", e);
        }
    }
    
    /**
     * Parse answer evaluation response
     */
    private Map<String, Object> parseEvaluationResponse(String response) {
        try {
            String cleaned = cleanJsonResponse(response);
            return objectMapper.readValue(cleaned, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            log.error("Error parsing evaluation response: {}", response, e);
            throw new RuntimeException("Failed to parse evaluation", e);
        }
    }
    
    /**
     * Parse skill analysis response
     */
    private Map<String, Object> parseSkillAnalysisResponse(String response) {
        try {
            String cleaned = cleanJsonResponse(response);
            return objectMapper.readValue(cleaned, new TypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            log.error("Error parsing skill analysis response: {}", response, e);
            throw new RuntimeException("Failed to parse skill analysis", e);
        }
    }
    
    /**
     * Clean JSON response (remove markdown code blocks)
     */
    private String cleanJsonResponse(String response) {
        if (response == null) {
            return "{}";
        }
        
        String cleaned = response.trim();
        
        // Remove markdown code blocks
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.substring(7);
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3);
        }
        
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3);
        }
        
        return cleaned.trim();
    }
}
