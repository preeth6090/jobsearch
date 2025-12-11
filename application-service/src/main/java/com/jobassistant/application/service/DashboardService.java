package com.jobassistant.application.service;

import com.jobassistant.application.dto.*;
import com.jobassistant.application.entity.Application;
import com.jobassistant.application.entity.Interview;
import com.jobassistant.application.entity.Task;
import com.jobassistant.application.repository.ApplicationRepository;
import com.jobassistant.application.repository.InterviewRepository;
import com.jobassistant.application.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final TaskRepository taskRepository;

    public DashboardDataDto getDashboardData(Long userId) {
        log.info("Getting dashboard data for user: {}", userId);

        return DashboardDataDto.builder()
                .stats(getStats(userId))
                .recentActivity(getRecentActivity(userId))
                .applicationsOverTime(getApplicationsOverTime(userId))
                .successRate(getSuccessRate(userId))
                .build();
    }

    private DashboardStatsDto getStats(Long userId) {
        LocalDate today = LocalDate.now();
        
        // Active applications (not rejected or withdrawn)
        int activeApplications = applicationRepository.countByUserIdAndStatusNotIn(
                userId, 
                List.of("rejected", "withdrawn")
        ).intValue();

        // Interviews scheduled (upcoming)
        int interviewsScheduled = interviewRepository.countByUserIdAndScheduledDateAfter(
                userId, 
                LocalDateTime.now()
        );

        // Offers
        int offers = applicationRepository.countByUserIdAndStatus(userId, "offer").intValue();

        // Tasks due today (not completed)
        int tasksDueToday = taskRepository.countByUserIdAndDueDateAndIsCompleted(
                userId, 
                today, 
                false
        );

        return DashboardStatsDto.builder()
                .activeApplications(activeApplications)
                .interviewsScheduled(interviewsScheduled)
                .offers(offers)
                .tasksDueToday(tasksDueToday)
                .build();
    }

    private List<ActivityItemDto> getRecentActivity(Long userId) {
        List<ActivityItemDto> activities = new ArrayList<>();

        // Recent applications (last 10)
        List<Application> recentApplications = applicationRepository
                .findTop10ByUserIdOrderByCreatedAtDesc(userId);

        for (Application app : recentApplications) {
            String companyName = app.getCompany() != null ? app.getCompany().getName() : "Unknown Company";
            String jobTitle = app.getJobOpportunity() != null ? app.getJobOpportunity().getTitle() : "Unknown Position";
            
            activities.add(ActivityItemDto.builder()
                    .id("app-" + app.getId())
                    .type("application")
                    .title("Applied to " + companyName)
                    .description(jobTitle + " - Status: " + app.getStatus())
                    .timestamp(app.getCreatedAt())
                    .build());
        }

        // Recent interviews (last 5)
        List<Interview> recentInterviews = interviewRepository
                .findTop5ByUserIdOrderByScheduledAtDesc(userId);

        for (Interview interview : recentInterviews) {
            activities.add(ActivityItemDto.builder()
                    .id("interview-" + interview.getId())
                    .type("interview")
                    .title("Interview - " + interview.getInterviewType())
                    .description("Scheduled for " + interview.getScheduledAt())
                    .timestamp(interview.getCreatedAt())
                    .build());
        }

        // Recent tasks (last 5)
        List<Task> recentTasks = taskRepository
                .findTop5ByUserIdOrderByCreatedAtDesc(userId);

        for (Task task : recentTasks) {
            activities.add(ActivityItemDto.builder()
                    .id("task-" + task.getId())
                    .type("task")
                    .title(task.getTitle())
                    .description("Priority: " + task.getPriority() + " - Due: " + task.getDueDate())
                    .timestamp(task.getCreatedAt())
                    .build());
        }

        // Sort by timestamp descending and limit to 10
        return activities.stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .limit(10)
                .collect(Collectors.toList());
    }

    private List<ChartDataPointDto> getApplicationsOverTime(Long userId) {
        List<ChartDataPointDto> dataPoints = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(29); // Last 30 days

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            int count = applicationRepository.countByUserIdAndAppliedDate(userId, date);
            
            dataPoints.add(ChartDataPointDto.builder()
                    .date(date.format(formatter))
                    .value(count)
                    .label(date.format(DateTimeFormatter.ofPattern("MMM dd")))
                    .build());
        }

        return dataPoints;
    }

    private SuccessRateDto getSuccessRate(Long userId) {
        int total = applicationRepository.countByUserId(userId).intValue();
        
        // Interviewing (any interview stage)
        int interviewing = applicationRepository.countByUserIdAndStatusIn(
                userId,
                List.of("screening", "technical", "managerial", "hr")
        ).intValue();

        // Offers
        int offers = applicationRepository.countByUserIdAndStatus(userId, "offer").intValue();

        return SuccessRateDto.builder()
                .total(total)
                .interviewing(interviewing)
                .offers(offers)
                .build();
    }
}
