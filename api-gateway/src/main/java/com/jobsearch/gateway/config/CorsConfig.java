package com.jobsearch.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.web.cors.reactive.CorsUtils;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.List;

@Configuration
public class CorsConfig {

    private static final List<String> ALLOWED_ORIGINS = Arrays.asList(
        "http://localhost:3000",
        "http://localhost:5173"
    );

    private static final List<String> ALLOWED_METHODS = Arrays.asList(
        "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"
    );

    private static final List<String> ALLOWED_HEADERS = List.of("*");

    @Bean
    public WebFilter corsFilter() {
        return (ServerWebExchange exchange, WebFilterChain chain) -> {
            ServerHttpRequest request = exchange.getRequest();
            ServerHttpResponse response = exchange.getResponse();
            
            String origin = request.getHeaders().getOrigin();
            
            // Only add CORS headers if origin is in allowed list
            if (origin != null && ALLOWED_ORIGINS.contains(origin)) {
                // Remove any existing CORS headers first
                response.getHeaders().remove(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN);
                response.getHeaders().remove(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS);
                response.getHeaders().remove(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS);
                response.getHeaders().remove(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS);
                response.getHeaders().remove(HttpHeaders.ACCESS_CONTROL_MAX_AGE);
                response.getHeaders().remove(HttpHeaders.VARY);
                
                // Add CORS headers
                response.getHeaders().add(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, origin);
                response.getHeaders().add(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true");
                
                // Handle preflight requests
                if (CorsUtils.isPreFlightRequest(request)) {
                    response.getHeaders().add(HttpHeaders.ACCESS_CONTROL_ALLOW_METHODS, 
                        String.join(", ", ALLOWED_METHODS));
                    response.getHeaders().add(HttpHeaders.ACCESS_CONTROL_ALLOW_HEADERS, "*");
                    response.getHeaders().add(HttpHeaders.ACCESS_CONTROL_MAX_AGE, "3600");
                    response.setStatusCode(HttpStatus.OK);
                    return Mono.empty();
                }
            }
            
            return chain.filter(exchange).then(Mono.fromRunnable(() -> {
                // Ensure no duplicate headers after backend processing
                if (origin != null && ALLOWED_ORIGINS.contains(origin)) {
                    List<String> allowOrigins = response.getHeaders().get(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN);
                    if (allowOrigins != null && allowOrigins.size() > 1) {
                        response.getHeaders().set(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, origin);
                    }
                    
                    List<String> allowCreds = response.getHeaders().get(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS);
                    if (allowCreds != null && allowCreds.size() > 1) {
                        response.getHeaders().set(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true");
                    }
                }
            }));
        };
    }
}
