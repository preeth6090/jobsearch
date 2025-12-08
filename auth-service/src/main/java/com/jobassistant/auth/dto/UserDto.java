package com.jobassistant.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * User DTO for responses
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    
    private Long id;
    private String email;
    private String fullName;
    private String phone;
    private String currentRole;
    private Integer yearsOfExperience;
    private List<String> preferredLocations;
    private BigDecimal expectedCtc;
}
