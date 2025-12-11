package com.jobassistant.coach.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgressReportDTO {
    private String reportType; // weekly, monthly, all-time
    private java.time.LocalDateTime generatedAt;
    private Map<String, Object> summary;
    private SkillAnalysisDTO skillAnalysis;
    private java.util.List<TopicAnalysisDTO> topicBreakdown;
}
