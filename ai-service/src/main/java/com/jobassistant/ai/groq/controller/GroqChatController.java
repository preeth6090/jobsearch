package com.jobassistant.ai.groq.controller;

import com.jobassistant.ai.groq.dto.*;
import com.jobassistant.ai.groq.exception.GroqClientException;
import com.jobassistant.ai.groq.exception.InputTooLargeException;
import com.jobassistant.ai.groq.exception.InvalidModelException;
import com.jobassistant.ai.groq.exception.QuotaExceededException;
import com.jobassistant.ai.groq.service.GroqAIService;
import com.jobassistant.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

/**
 * REST Controller for GROQ AI chat and coaching features
 * 
 * <p>Endpoints:
 * <ul>
 *   <li>POST /api/v1/ai/chat - General chat completion</li>
 *   <li>POST /api/v1/ai/interview/question - Generate interview question</li>
 *   <li>POST /api/v1/ai/interview/evaluate - Evaluate interview answer</li>
 *   <li>POST /api/v1/ai/summarize/email - Summarize email content</li>
 *   <li>POST /api/v1/ai/score - Score text quality</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Validated
@Tag(name = "GROQ AI", description = "AI-powered chat, coaching, and content generation using GROQ LLM")
public class GroqChatController {
    
    private final GroqAIService groqAIService;
    
    /**
     * General chat endpoint
     * 
     * @param request chat request with prompt and optional parameters
     * @return chat response with AI-generated reply
     */
    @PostMapping("/chat")
    @Operation(
        summary = "Chat completion",
        description = "Generate AI response for general chat, questions, or content generation"
    )
    public ResponseEntity<ApiResponse<ChatResponse>> chat(@Valid @RequestBody ChatRequest request) {
        log.info("POST /api/v1/ai/chat - Prompt length: {}", request.getPrompt().length());
        
        long startTime = System.currentTimeMillis();
        
        try {
            // Build messages list
            List<Message> messages = new ArrayList<>();
            
            // Add conversation history if provided
            if (request.getConversationHistory() != null) {
                messages.addAll(request.getConversationHistory());
            }
            
            // Add system prompt if provided
            if (request.getSystemPrompt() != null && !request.getSystemPrompt().isBlank()) {
                messages.add(Message.system(request.getSystemPrompt()));
            }
            
            // Add user prompt
            messages.add(Message.user(request.getPrompt()));
            
            // Call GROQ service with optional model parameter
            GroqChatResponse groqResponse = groqAIService.chat(
                messages, 
                request.getTemperature(), 
                request.getMaxTokens(),
                request.getModel()  // Optional model parameter
            );
            
            long duration = System.currentTimeMillis() - startTime;
            
            // Build response
            ChatResponse response = ChatResponse.builder()
                    .reply(groqResponse.getFirstContent())
                    .model(groqResponse.getModel())
                    .usage(groqResponse.getUsage())
                    .durationMs(duration)
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response, "Chat completed successfully"));
            
        } catch (InputTooLargeException e) {
            log.warn("Input too large: {} - {} characters (max: {})", 
                e.getInputType(), e.getInputSize(), e.getMaxSize());
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(ApiResponse.error("INPUT_TOO_LARGE", e.getMessage()));
        } catch (InvalidModelException e) {
            log.warn("Invalid model requested: {}", e.getRequestedModel());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("INVALID_MODEL", e.getMessage()));
        } catch (QuotaExceededException e) {
            log.warn("Quota exceeded for model: {}", e.getModel());
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(ApiResponse.error("QUOTA_EXCEEDED", e.getMessage()));
        } catch (GroqClientException e) {
            log.error("GROQ chat error", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(ApiResponse.error("GROQ_ERROR", "AI service error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in chat", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
        }
    }
    
    /**
     * Generate interview question
     * 
     * @param request interview question parameters
     * @return generated interview question
     */
    @PostMapping("/interview/question")
    @Operation(
        summary = "Generate interview question",
        description = "Generate an interview question for a specific role, topic, and difficulty"
    )
    public ResponseEntity<ApiResponse<String>> generateInterviewQuestion(
            @Valid @RequestBody InterviewQuestionRequest request) {
        
        log.info("POST /api/v1/ai/interview/question - Role: {}, Topic: {}, Difficulty: {}",
                request.getRole(), request.getTopic(), request.getDifficulty());
        
        try {
            String question = groqAIService.generateInterviewQuestion(
                    request.getRole(),
                    request.getTopic(),
                    request.getDifficulty()
            );
            
            return ResponseEntity.ok(ApiResponse.success(question, "Question generated successfully"));
            
        } catch (GroqClientException e) {
            log.error("GROQ question generation error", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(ApiResponse.error("GROQ_ERROR", "AI service error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in question generation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
        }
    }
    
    /**
     * Evaluate interview answer
     * 
     * @param request evaluation parameters
     * @return evaluation with score and feedback
     */
    @PostMapping("/interview/evaluate")
    @Operation(
        summary = "Evaluate interview answer",
        description = "Evaluate a candidate's interview answer and provide detailed feedback"
    )
    public ResponseEntity<ApiResponse<String>> evaluateAnswer(
            @Valid @RequestBody EvaluateAnswerRequest request) {
        
        log.info("POST /api/v1/ai/interview/evaluate - Question length: {}, Answer length: {}",
                request.getQuestion().length(), request.getAnswer().length());
        
        try {
            String evaluation = groqAIService.evaluateInterviewAnswer(
                    request.getQuestion(),
                    request.getAnswer(),
                    request.getExpectedKeyPoints()
            );
            
            return ResponseEntity.ok(ApiResponse.success(evaluation, "Answer evaluated successfully"));
            
        } catch (GroqClientException e) {
            log.error("GROQ evaluation error", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(ApiResponse.error("GROQ_ERROR", "AI service error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in answer evaluation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
        }
    }
    
    /**
     * Summarize email content
     * 
     * @param request email content to summarize
     * @return concise email summary
     */
    @PostMapping("/summarize/email")
    @Operation(
        summary = "Summarize email",
        description = "Generate a concise summary of email content"
    )
    public ResponseEntity<ApiResponse<String>> summarizeEmail(
            @RequestBody java.util.Map<String, String> request) {
        
        String subject = request.getOrDefault("subject", "");
        String body = request.getOrDefault("body", "");
        int maxLength = Integer.parseInt(request.getOrDefault("maxLength", "100"));
        
        log.info("POST /api/v1/ai/summarize/email - Subject length: {}, Body length: {}",
                subject.length(), body.length());
        
        try {
            String summary = groqAIService.summarizeEmail(subject, body, maxLength);
            
            return ResponseEntity.ok(ApiResponse.success(summary, "Email summarized successfully"));
            
        } catch (GroqClientException e) {
            log.error("GROQ summarization error", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(ApiResponse.error("GROQ_ERROR", "AI service error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in email summarization", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
        }
    }
    
    /**
     * Score text quality
     * 
     * @param request text to score
     * @return score and feedback
     */
    @PostMapping("/score")
    @Operation(
        summary = "Score text quality",
        description = "Score and provide feedback on text quality (resume, cover letter, etc.)"
    )
    public ResponseEntity<ApiResponse<String>> scoreText(
            @RequestBody java.util.Map<String, String> request) {
        
        String textType = request.getOrDefault("textType", "text");
        String content = request.get("content");
        
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("VALIDATION_ERROR", "Content must not be blank"));
        }
        
        log.info("POST /api/v1/ai/score - Type: {}, Content length: {}", textType, content.length());
        
        try {
            String score = groqAIService.scoreText(textType, content);
            
            return ResponseEntity.ok(ApiResponse.success(score, "Text scored successfully"));
            
        } catch (GroqClientException e) {
            log.error("GROQ scoring error", e);
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(ApiResponse.error("GROQ_ERROR", "AI service error: " + e.getMessage()));
        } catch (Exception e) {
            log.error("Unexpected error in text scoring", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("INTERNAL_ERROR", "An unexpected error occurred"));
        }
    }
}
