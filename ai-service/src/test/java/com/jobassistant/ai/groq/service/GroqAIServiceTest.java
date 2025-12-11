package com.jobassistant.ai.groq.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobassistant.ai.groq.config.GroqProperties;
import com.jobassistant.ai.groq.config.ModelMetadata;
import com.jobassistant.ai.groq.dto.*;
import com.jobassistant.ai.groq.exception.GroqClientException;
import com.jobassistant.ai.groq.exception.GroqRateLimitException;
import okhttp3.mockwebserver.MockResponse;
import okhttp3.mockwebserver.MockWebServer;
import org.junit.jupiter.api.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.IOException;
import java.time.Duration;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for GroqAIService
 * 
 * @author Job Assistant Team
 * @since 1.0.0
 */
class GroqAIServiceTest {
    
    private static MockWebServer mockWebServer;
    private GroqAIService groqAIService;
    private GroqProperties groqProperties;
    private ObjectMapper objectMapper;
    private ModelRegistry modelRegistry;
    private QuotaTracker quotaTracker;
    private GroqMetricsService metricsService;
    
    @BeforeAll
    static void setUpClass() throws IOException {
        mockWebServer = new MockWebServer();
        mockWebServer.start();
    }
    
    @AfterAll
    static void tearDownClass() throws IOException {
        mockWebServer.shutdown();
    }
    
    @BeforeEach
    void setUp() {
        // Setup properties
        groqProperties = new GroqProperties();
        groqProperties.setKey("test-api-key");
        groqProperties.setUrl(mockWebServer.url("/").toString());
        groqProperties.setDefaultModel("llama3-70b-8192");
        groqProperties.setConnectTimeout(5000);
        groqProperties.setReadTimeout(5000);
        groqProperties.setMaxRetryAttempts(2);
        groqProperties.setRetryBackoffMs(100);
        groqProperties.setDefaultTemperature(0.7);
        groqProperties.setDefaultMaxTokens(1024);
        groqProperties.setEnableRequestLogging(false);
        
        // Setup WebClient
        WebClient webClient = WebClient.builder()
                .baseUrl(groqProperties.getUrl())
                .build();
        
        objectMapper = new ObjectMapper();
        
        // Mock the new dependencies
        modelRegistry = mock(ModelRegistry.class);
        quotaTracker = mock(QuotaTracker.class);
        metricsService = mock(GroqMetricsService.class);
        
        // Setup default model behavior
        when(modelRegistry.resolveModel(anyString())).thenReturn("llama3-70b-8192");
        when(modelRegistry.resolveModel(null)).thenReturn("llama3-70b-8192");
        when(modelRegistry.getModelMetadata(anyString())).thenReturn(
            ModelMetadata.builder()
                .id("llama3-70b-8192")
                .maxOutputTokens(8192)
                .build()
        );
        
        // Quota tracker does nothing by default (not throwing)
        doNothing().when(quotaTracker).checkAndIncrementQuota(anyString());
        
        // Metrics service does nothing by default
        doNothing().when(metricsService).recordRequest(anyString(), anyBoolean());
        doNothing().when(metricsService).recordLatency(anyString(), any(Duration.class));
        doNothing().when(metricsService).recordTokens(anyString(), anyInt());
        doNothing().when(metricsService).recordInputTokens(anyString(), anyInt());
        doNothing().when(metricsService).recordOutputTokens(anyString(), anyInt());
        doNothing().when(metricsService).recordError(anyString(), anyString());
        
        groqAIService = new GroqAIService(webClient, groqProperties, objectMapper, 
                modelRegistry, quotaTracker, metricsService);
    }
    
    @Test
    @DisplayName("Should successfully generate chat completion")
    void testChatSuccess() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .id("chatcmpl-123")
                .model("llama3-70b-8192")
                .created(System.currentTimeMillis() / 1000)
                .choices(List.of(
                        Choice.builder()
                                .index(0)
                                .message(Message.builder()
                                        .role("assistant")
                                        .content("Hello! How can I help you today?")
                                        .build())
                                .finishReason("stop")
                                .build()
                ))
                .usage(Usage.builder()
                        .promptTokens(10)
                        .completionTokens(8)
                        .totalTokens(18)
                        .build())
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String response = groqAIService.chat("You are a helpful assistant", "Hello");
        
        // Then
        assertNotNull(response);
        assertEquals("Hello! How can I help you today?", response);
    }
    
    @Test
    @DisplayName("Should handle conversation with multiple messages")
    void testChatWithConversation() throws Exception {
        // Given
        List<Message> messages = List.of(
                Message.system("You are a helpful assistant"),
                Message.user("What is Java?"),
                Message.assistant("Java is a programming language"),
                Message.user("Tell me more")
        );
        
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .id("chatcmpl-456")
                .model("llama3-70b-8192")
                .choices(List.of(
                        Choice.builder()
                                .message(Message.assistant("Java is an object-oriented language..."))
                                .build()
                ))
                .usage(Usage.builder().totalTokens(50).build())
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        GroqChatResponse response = groqAIService.chat(messages);
        
        // Then
        assertNotNull(response);
        assertEquals("Java is an object-oriented language...", response.getFirstContent());
    }
    
    @Test
    @DisplayName("Should throw GroqRateLimitException on 429 response")
    void testRateLimitException() {
        // Given
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(429)
                .setBody("{\"error\": {\"message\": \"Rate limit exceeded\"}}")
                .addHeader("Retry-After", "60")
                .addHeader("Content-Type", "application/json"));
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(429)
                .setBody("{\"error\": {\"message\": \"Rate limit exceeded\"}}")
                .addHeader("Retry-After", "60")
                .addHeader("Content-Type", "application/json"));
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(429)
                .setBody("{\"error\": {\"message\": \"Rate limit exceeded\"}}")
                .addHeader("Retry-After", "60")
                .addHeader("Content-Type", "application/json"));
        
        // When & Then
        GroqRateLimitException exception = assertThrows(
                GroqRateLimitException.class,
                () -> groqAIService.chat("system", "user")
        );
        
        assertNotNull(exception.getRetryAfterSeconds());
        assertEquals(60L, exception.getRetryAfterSeconds());
    }
    
    @Test
    @DisplayName("Should throw GroqClientException on 400 Bad Request")
    void testBadRequestException() {
        // Given
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(400)
                .setBody("{\"error\": {\"message\": \"Invalid request\"}}")
                .addHeader("Content-Type", "application/json"));
        
        // When & Then
        GroqClientException exception = assertThrows(
                GroqClientException.class,
                () -> groqAIService.chat("system", "user")
        );
        
        assertEquals(400, exception.getStatusCode());
        assertEquals("BAD_REQUEST", exception.getErrorCode());
    }
    
    @Test
    @DisplayName("Should throw GroqClientException on 401 Unauthorized")
    void testUnauthorizedException() {
        // Given
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(401)
                .setBody("{\"error\": {\"message\": \"Invalid API key\"}}")
                .addHeader("Content-Type", "application/json"));
        
        // When & Then
        GroqClientException exception = assertThrows(
                GroqClientException.class,
                () -> groqAIService.chat("system", "user")
        );
        
        assertEquals(401, exception.getStatusCode());
        assertEquals("UNAUTHORIZED", exception.getErrorCode());
    }
    
    @Test
    @DisplayName("Should retry on 500 Internal Server Error")
    void testRetryOn500() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .id("chatcmpl-789")
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("Success after retry"))
                        .build()))
                .build();
        
        // First attempt fails
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(500)
                .setBody("{\"error\": {\"message\": \"Internal server error\"}}"));
        
        // Second attempt succeeds
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String response = groqAIService.chat("system", "user");
        
        // Then
        assertNotNull(response);
        assertEquals("Success after retry", response);
    }
    
    @Test
    @DisplayName("Should throw exception after max retries exceeded")
    void testMaxRetriesExceeded() {
        // Given - all attempts fail
        for (int i = 0; i < 3; i++) {
            mockWebServer.enqueue(new MockResponse()
                    .setResponseCode(500)
                    .setBody("{\"error\": {\"message\": \"Internal server error\"}}"));
        }
        
        // When & Then
        assertThrows(GroqClientException.class, () -> groqAIService.chat("system", "user"));
    }
    
    @Test
    @DisplayName("Should generate interview question successfully")
    void testGenerateInterviewQuestion() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("What is polymorphism in Java?"))
                        .build()))
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String question = groqAIService.generateInterviewQuestion(
                "Software Engineer", "Java", "Medium"
        );
        
        // Then
        assertNotNull(question);
        assertEquals("What is polymorphism in Java?", question);
    }
    
    @Test
    @DisplayName("Should evaluate interview answer successfully")
    void testEvaluateInterviewAnswer() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("Score: 8/10. Good understanding shown..."))
                        .build()))
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String evaluation = groqAIService.evaluateInterviewAnswer(
                "What is polymorphism?",
                "Polymorphism allows objects to take many forms...",
                "Should mention inheritance, method overriding"
        );
        
        // Then
        assertNotNull(evaluation);
        assertTrue(evaluation.contains("Score"));
    }
    
    @Test
    @DisplayName("Should summarize email successfully")
    void testSummarizeEmail() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("Interview scheduled for Software Engineer position"))
                        .build()))
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String summary = groqAIService.summarizeEmail(
                "Interview Invitation",
                "We would like to invite you for an interview...",
                50
        );
        
        // Then
        assertNotNull(summary);
        assertTrue(summary.contains("Interview"));
    }
    
    @Test
    @DisplayName("Should score text successfully")
    void testScoreText() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("Overall Score: 85/100..."))
                        .build()))
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        String score = groqAIService.scoreText("resume", "Experienced software engineer...");
        
        // Then
        assertNotNull(score);
        assertTrue(score.contains("Score"));
    }
    
    @Test
    @DisplayName("Should use custom temperature and max tokens")
    void testCustomParameters() throws Exception {
        // Given
        GroqChatResponse mockResponse = GroqChatResponse.builder()
                .choices(List.of(Choice.builder()
                        .message(Message.assistant("Creative response"))
                        .build()))
                .build();
        
        mockWebServer.enqueue(new MockResponse()
                .setResponseCode(200)
                .setBody(objectMapper.writeValueAsString(mockResponse))
                .addHeader("Content-Type", "application/json"));
        
        // When
        GroqChatResponse response = groqAIService.chat(
                List.of(Message.user("Tell me a story")),
                1.5,  // High temperature for creativity
                2048  // More tokens
        );
        
        // Then
        assertNotNull(response);
        assertEquals("Creative response", response.getFirstContent());
    }
}
