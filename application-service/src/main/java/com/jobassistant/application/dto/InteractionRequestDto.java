package com.jobassistant.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InteractionRequestDto {
    
    @NotNull(message = "Application ID is required")
    private Long applicationId;
    
    @NotBlank(message = "Interaction type is required")
    @Pattern(regexp = "email|call|meeting|note", 
             message = "Interaction type must be one of: email, call, meeting, note")
    private String interactionType;
    
    @Pattern(regexp = "inbound|outbound", 
             message = "Direction must be either: inbound or outbound")
    private String direction;
    
    @Size(max = 500, message = "Subject must not exceed 500 characters")
    private String subject;
    
    private String content;
    
    @Size(max = 255, message = "Email message ID must not exceed 255 characters")
    private String emailMessageId;
    
    @NotNull(message = "Occurred at timestamp is required")
    private LocalDateTime occurredAt;
}
