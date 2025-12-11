package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeParseResponse {
    private List<String> skills;
    private Integer experienceYears;
    private List<Map<String, Object>> education;
    private List<Map<String, Object>> projects;
    private List<String> certifications;
    private String summary;
}
