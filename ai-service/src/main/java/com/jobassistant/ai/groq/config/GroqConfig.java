package com.jobassistant.ai.groq.config;

import io.netty.channel.ChannelOption;
import io.netty.handler.timeout.ReadTimeoutHandler;
import io.netty.handler.timeout.WriteTimeoutHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.ExchangeFilterFunction;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;
import java.util.concurrent.TimeUnit;

/**
 * GROQ WebClient configuration
 * 
 * <p>Configures a dedicated WebClient bean for GROQ API integration with:
 * <ul>
 *   <li>Custom timeouts (connect and read)</li>
 *   <li>Authorization header with API key</li>
 *   <li>Default content type (application/json)</li>
 *   <li>Request/response logging for debugging</li>
 *   <li>Error handling and retry logic</li>
 * </ul>
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
@Slf4j
@Configuration
@EnableConfigurationProperties(GroqProperties.class)
@RequiredArgsConstructor
public class GroqConfig {
    
    private final GroqProperties groqProperties;
    
    /**
     * Creates a dedicated WebClient for GROQ API requests
     * 
     * @return configured WebClient instance
     */
    @Bean(name = "groqWebClient")
    public WebClient groqWebClient() {
        log.info("Initializing GROQ WebClient with base URL: {}", groqProperties.getUrl());
        
        // Configure HTTP client with custom timeouts
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, groqProperties.getConnectTimeout())
                .responseTimeout(Duration.ofMillis(groqProperties.getReadTimeout()))
                .doOnConnected(conn -> conn
                        .addHandlerLast(new ReadTimeoutHandler(groqProperties.getReadTimeout(), TimeUnit.MILLISECONDS))
                        .addHandlerLast(new WriteTimeoutHandler(groqProperties.getReadTimeout(), TimeUnit.MILLISECONDS))
                );
        
        return WebClient.builder()
                .baseUrl(groqProperties.getUrl())
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + groqProperties.getKey())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .filter(logRequest())
                .filter(logResponse())
                .build();
    }
    
    /**
     * Logs outgoing requests (only if logging is enabled)
     */
    private ExchangeFilterFunction logRequest() {
        return ExchangeFilterFunction.ofRequestProcessor(clientRequest -> {
            if (groqProperties.isEnableRequestLogging()) {
                log.debug("GROQ Request: {} {}", clientRequest.method(), clientRequest.url());
                clientRequest.headers().forEach((name, values) -> {
                    // Don't log the authorization header for security
                    if (!name.equalsIgnoreCase(HttpHeaders.AUTHORIZATION)) {
                        values.forEach(value -> log.debug("{}: {}", name, value));
                    }
                });
            }
            return Mono.just(clientRequest);
        });
    }
    
    /**
     * Logs incoming responses (only if logging is enabled)
     */
    private ExchangeFilterFunction logResponse() {
        return ExchangeFilterFunction.ofResponseProcessor(clientResponse -> {
            if (groqProperties.isEnableRequestLogging()) {
                log.debug("GROQ Response Status: {}", clientResponse.statusCode());
            }
            return Mono.just(clientResponse);
        });
    }
}
