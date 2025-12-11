package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardDataDto {
    private DashboardStatsDto stats;
    private List<ActivityItemDto> recentActivity;
    private List<ChartDataPointDto> applicationsOverTime;
    private SuccessRateDto successRate;
}
