package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for interview question generation
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class InterviewQuestionRequest {
    
    /**
     * Job role (e.g., "Software Engineer", "Data Scientist")
     */
    @NotBlank(message = "Role must not be blank")
    private String role;
    
    /**
     * Topic or skill (e.g., "Java", "System Design", "Algorithms")
     */
    @NotBlank(message = "Topic must not be blank")
    private String topic;
    
    /**
     * Difficulty level: "Easy", "Medium", "Hard"
     */
    @NotBlank(message = "Difficulty must not be blank")
    private String difficulty;
}
