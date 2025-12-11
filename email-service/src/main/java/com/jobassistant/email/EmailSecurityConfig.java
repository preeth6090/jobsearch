package com.jobassistant.email;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class EmailSecurityConfig {

    private final EmailJwtAuthenticationFilter jwtAuthenticationFilter;

    // private final JwtAuthenticationFilter jwtAuthenticationFilter; // Removed final because initialized in constructor

    // Add constructor manually to print debug
    // Remove @RequiredArgsConstructor if I add manual constructor, but simpler to use @PostConstruct or just add to bean method

    @Bean
    @org.springframework.context.annotation.Primary
    @org.springframework.core.annotation.Order(1)
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/email/oauth2/**").permitAll() // Allow OAuth endpoints without auth
                .requestMatchers("/api/v1/email/accounts/connect/**").permitAll() // Allow connect endpoints
                .requestMatchers("/api/v1/email/**").authenticated() // Secure all other email endpoints
                .anyRequest().permitAll() // Allow actuator/health etc
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
            
        System.out.println("Security Filter Chain configured: CSRF disabled, Stateless, JWT Filter added");
        
        return http.build();
    }
}
