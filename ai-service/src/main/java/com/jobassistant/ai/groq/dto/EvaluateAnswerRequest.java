package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for interview answer evaluation
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class EvaluateAnswerRequest {
    
    /**
     * The interview question
     */
    @NotBlank(message = "Question must not be blank")
    private String question;
    
    /**
     * Candidate's answer
     */
    @NotBlank(message = "Answer must not be blank")
    private String answer;
    
    /**
     * Optional expected key points
     */
    private String expectedKeyPoints;
}
