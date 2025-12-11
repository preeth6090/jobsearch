package com.jobassistant.ai.groq.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Represents a chat message in the GROQ conversation
 * 
 * <p>Message roles:
 * <ul>
 *   <li><b>system</b>: Instructions for the AI behavior</li>
 *   <li><b>user</b>: User's input/question</li>
 *   <li><b>assistant</b>: AI's response</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Message {
    
    /**
     * Role of the message sender
     * Valid values: "system", "user", "assistant"
     */
    @NotBlank(message = "Message role must not be blank")
    private String role;
    
    /**
     * Content of the message
     */
    @NotBlank(message = "Message content must not be blank")
    private String content;
    
    /**
     * Creates a system message (instructions for AI)
     */
    public static Message system(String content) {
        return Message.builder()
                .role("system")
                .content(content)
                .build();
    }
    
    /**
     * Creates a user message
     */
    public static Message user(String content) {
        return Message.builder()
                .role("user")
                .content(content)
                .build();
    }
    
    /**
     * Creates an assistant message
     */
    public static Message assistant(String content) {
        return Message.builder()
                .role("assistant")
                .content(content)
                .build();
    }
}
