package com.jobassistant.coach.controller;

import com.jobassistant.coach.dto.ProgressReportDTO;
import com.jobassistant.coach.dto.SkillAnalysisDTO;
import com.jobassistant.coach.dto.TopicAnalysisDTO;
import com.jobassistant.coach.service.SkillAnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/coach/analysis")
@RequiredArgsConstructor
public class SkillAnalysisController {

    private final SkillAnalysisService skillAnalysisService;

    @GetMapping("/skills")
    public ResponseEntity<SkillAnalysisDTO> getOverallSkillAnalysis(
            @RequestHeader("X-User-Id") Long userId
    ) {
        SkillAnalysisDTO analysis = skillAnalysisService.getOverallSkillAnalysis(userId);
        return ResponseEntity.ok(analysis);
    }

    @GetMapping("/topics/{topic}")
    public ResponseEntity<TopicAnalysisDTO> getTopicAnalysis(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable String topic
    ) {
        TopicAnalysisDTO analysis = skillAnalysisService.getTopicAnalysis(userId, topic);
        return ResponseEntity.ok(analysis);
    }

    @GetMapping("/progress")
    public ResponseEntity<ProgressReportDTO> getProgressReport(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam(defaultValue = "all-time") String reportType
    ) {
        ProgressReportDTO report = skillAnalysisService.getProgressReport(userId, reportType);
        return ResponseEntity.ok(report);
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<String>> getRecommendations(
            @RequestHeader("X-User-Id") Long userId
    ) {
        List<String> recommendations = skillAnalysisService.getRecommendations(userId);
        return ResponseEntity.ok(recommendations);
    }
}
