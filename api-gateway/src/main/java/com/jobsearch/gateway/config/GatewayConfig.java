package com.jobsearch.gateway.config;

import com.jobsearch.gateway.filter.JwtAuthenticationGatewayFilterFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Value("${services.auth.url}")
    private String authServiceUrl;
    
    @Value("${services.email.url}")
    private String emailServiceUrl;
    
    @Value("${services.application.url}")
    private String applicationServiceUrl;
    
    @Value("${services.coach.url}")
    private String coachServiceUrl;
    
    @Value("${services.ai.url}")
    private String aiServiceUrl;

    @Bean
    public RouteLocator customRouteLocator(
            RouteLocatorBuilder builder, 
            JwtAuthenticationGatewayFilterFactory jwtFilter) {
        return builder.routes()
                // Auth Service - Public routes (no JWT)
                .route("auth-service", r -> r
                        .path("/api/v1/auth/**")
                        .uri(authServiceUrl))
                
                // Email Service - Protected routes
                .route("email-service", r -> r
                        .path("/api/v1/email/**")
                        .filters(f -> f.filter(jwtFilter.apply(new JwtAuthenticationGatewayFilterFactory.Config())))
                        .uri(emailServiceUrl))
                
                // AI Service - Protected routes
                .route("ai-service", r -> r
                        .path("/ai/**")
                        .filters(f -> f.filter(jwtFilter.apply(new JwtAuthenticationGatewayFilterFactory.Config())))
                        .uri(aiServiceUrl))
                
                // Application Service - Protected routes (includes tasks and dashboard)
                .route("application-service", r -> r
                        .path("/api/v1/companies/**", "/api/v1/jobs/**", "/api/v1/applications/**", 
                              "/api/v1/interactions/**", "/api/v1/interviews/**", "/api/v1/tasks/**", 
                              "/api/v1/dashboard/**")
                        .filters(f -> f.filter(jwtFilter.apply(new JwtAuthenticationGatewayFilterFactory.Config())))
                        .uri(applicationServiceUrl))
                
                // Coach Service - Protected routes
                .route("coach-service", r -> r
                        .path("/api/v1/coach/**")
                        .filters(f -> f.filter(jwtFilter.apply(new JwtAuthenticationGatewayFilterFactory.Config())))
                        .uri(coachServiceUrl))
                
                .build();
    }
}
