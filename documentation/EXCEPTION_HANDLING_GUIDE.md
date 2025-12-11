# Exception Handling Guide - Job Search AI Assistant

## 📋 Overview

This guide documents the comprehensive exception handling strategy implemented across all microservices in the Job Search AI Assistant backend system.

---

## 🎯 Exception Handling Architecture

### Global Exception Handler (Common Module)

**Location**: `common/src/main/java/com/jobassistant/common/exception/GlobalExceptionHandler.java`

**Purpose**: Centralized exception handling for all REST controllers across all microservices

**Features**:
- ✅ `@RestControllerAdvice` for global exception handling
- ✅ Consistent error response format
- ✅ Proper HTTP status codes
- ✅ Detailed error logging
- ✅ Exception-specific handling
- ✅ Generic fallback handler

---

## 🔧 Exception Types & HTTP Status Mapping

### 1. ResourceNotFoundException → 404 NOT_FOUND

**When to Use**: Requested resource doesn't exist in database

**Example**:
```java
throw new ResourceNotFoundException("Company not found with id: " + id);
```

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Company not found with id: 123",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Resource not found",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: `404 NOT_FOUND`

---

### 2. UnauthorizedException → 401 UNAUTHORIZED

**When to Use**: User is not authenticated or token is invalid

**Example**:
```java
throw new UnauthorizedException("Invalid or expired token");
```

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid or expired token",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Authentication failed",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: `401 UNAUTHORIZED`

---

### 3. ValidationException → 400 BAD_REQUEST

**When to Use**: Business validation rules fail

**Example**:
```java
throw new ValidationException("Email already exists");
```

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email already exists",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Validation failed",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: `400 BAD_REQUEST`

---

### 4. MethodArgumentNotValidException → 400 BAD_REQUEST

**When to Use**: Spring validation annotations fail (@NotNull, @Email, etc.)

**Automatic Handling**: Spring throws this automatically on validation failure

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed: email must be a valid email address; name cannot be null",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Invalid request data",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: `400 BAD_REQUEST`

---

### 5. BusinessException → Custom Status Code

**When to Use**: Custom business logic errors with specific status codes

**Example**:
```java
throw new BusinessException("Cannot delete company with active applications", HttpStatus.CONFLICT);
```

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "BUSINESS_ERROR",
    "message": "Cannot delete company with active applications",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Business rule violation",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: Custom (e.g., `409 CONFLICT`, `403 FORBIDDEN`, etc.)

---

### 6. Generic Exception → 500 INTERNAL_SERVER_ERROR

**When to Use**: Catch-all for unexpected errors

**Automatic Handling**: Any unhandled exception

**Response**:
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred. Please try again later.",
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "data": null,
  "message": "Internal server error",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**HTTP Status**: `500 INTERNAL_SERVER_ERROR`

**Note**: Original exception message is logged but not exposed to client for security

---

## 🏗️ Exception Class Structure

### Base Exception Classes

**Location**: `common/src/main/java/com/jobassistant/common/exception/`

```java
// 1. ResourceNotFoundException.java
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}

// 2. UnauthorizedException.java
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}

// 3. ValidationException.java
public class ValidationException extends RuntimeException {
    public ValidationException(String message) {
        super(message);
    }
}

// 4. BusinessException.java
public class BusinessException extends RuntimeException {
    private HttpStatus status;
    
    public BusinessException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }
    
    public HttpStatus getStatus() {
        return status;
    }
}
```

---

## 📦 Service-Specific Exception Implementation

### Auth Service Exception Handling

**Status**: ✅ **IMPLEMENTED**

**Configuration**:
```java
// auth-service/pom.xml - common module dependency
<dependency>
    <groupId>com.jobassistant</groupId>
    <artifactId>common</artifactId>
    <version>1.0-SNAPSHOT</version>
</dependency>
```

**Usage Examples**:
```java
// AuthService.java
public LoginResponseDTO login(LoginRequestDTO request) {
    User user = userRepository.findByEmail(request.getEmail())
        .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));
    
    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
        throw new UnauthorizedException("Invalid credentials");
    }
    
    // Continue with login logic
}

// JwtService.java
public boolean validateToken(String token) {
    try {
        Jwts.parser().setSigningKey(secret).parseClaimsJws(token);
        return true;
    } catch (JwtException e) {
        throw new UnauthorizedException("Invalid or expired JWT token");
    }
}
```

---

### Email Service Exception Handling

**Status**: ✅ **IMPLEMENTED**

**Usage Examples**:
```java
// EmailService.java
public EmailDTO getEmailById(Long id, Long userId) {
    Email email = emailRepository.findByIdAndUserId(id, userId)
        .orElseThrow(() -> new ResourceNotFoundException("Email not found with id: " + id));
    
    return emailMapper.toDTO(email);
}

// EmailSyncService.java
public void syncEmails(Long userId) {
    OAuthToken token = tokenRepository.findByUserId(userId)
        .orElseThrow(() -> new ValidationException("Gmail account not connected. Please authorize first."));
    
    if (token.isExpired()) {
        throw new UnauthorizedException("Gmail token expired. Please re-authorize.");
    }
    
    // Continue with sync logic
}

// ApplicationServiceClient.java
public void createApplication(EmailClassificationDTO classification, Long userId) {
    try {
        // HTTP call to application-service
    } catch (HttpClientErrorException.NotFound e) {
        throw new ResourceNotFoundException("Application service unavailable");
    } catch (HttpServerErrorException e) {
        throw new BusinessException("Failed to create application: " + e.getMessage(), HttpStatus.SERVICE_UNAVAILABLE);
    }
}
```

---

### Application Service Exception Handling

**Status**: ✅ **IMPLEMENTED**

**Usage Examples**:
```java
// CompanyService.java
public CompanyDTO createCompany(CompanyDTO dto, Long userId) {
    if (companyRepository.existsByNameAndUserId(dto.getName(), userId)) {
        throw new ValidationException("Company with name '" + dto.getName() + "' already exists");
    }
    
    // Continue with creation
}

// ApplicationService.java
public ApplicationDTO updateStatus(Long id, String status, Long userId) {
    Application app = applicationRepository.findByIdAndUserId(id, userId)
        .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + id));
    
    if (!isValidStatusTransition(app.getStatus(), status)) {
        throw new BusinessException(
            "Invalid status transition from " + app.getStatus() + " to " + status,
            HttpStatus.CONFLICT
        );
    }
    
    // Continue with update
}

// InterviewService.java
public InterviewDTO scheduleInterview(InterviewDTO dto, Long userId) {
    Application app = applicationRepository.findByIdAndUserId(dto.getApplicationId(), userId)
        .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
    
    if (dto.getScheduledAt().isBefore(LocalDateTime.now())) {
        throw new ValidationException("Interview cannot be scheduled in the past");
    }
    
    // Continue with scheduling
}
```

---

### Coach Service Exception Handling

**Status**: ✅ **IMPLEMENTED** (with service-specific GlobalExceptionHandler)

**Additional Exception Types**:
```java
// InvalidFileException.java
public class InvalidFileException extends RuntimeException {
    public InvalidFileException(String message) {
        super(message);
    }
}

// FileStorageException.java
public class FileStorageException extends RuntimeException {
    public FileStorageException(String message, Throwable cause) {
        super(message, cause);
    }
}
```

**Usage Examples**:
```java
// ResumeService.java
public ResumeDTO uploadResume(MultipartFile file, Long userId) {
    if (file.isEmpty()) {
        throw new InvalidFileException("Resume file cannot be empty");
    }
    
    if (!file.getContentType().equals("application/pdf")) {
        throw new InvalidFileException("Only PDF files are supported");
    }
    
    if (file.getSize() > MAX_FILE_SIZE) {
        throw new InvalidFileException("File size exceeds maximum limit of " + MAX_FILE_SIZE + " bytes");
    }
    
    try {
        // Store file
    } catch (IOException e) {
        throw new FileStorageException("Failed to store resume file", e);
    }
}

// PracticeService.java
public PracticeSessionDTO getSession(Long id, Long userId) {
    return practiceRepository.findByIdAndUserId(id, userId)
        .map(practiceMapper::toDTO)
        .orElseThrow(() -> new ResourceNotFoundException("Practice session not found with id: " + id));
}
```

---

### AI Service Exception Handling

**Status**: ✅ **IMPLEMENTED**

**Usage Examples**:
```java
// GeminiService.java
public String classifyEmail(String emailContent) {
    try {
        // Call Gemini API
    } catch (RestClientException e) {
        throw new BusinessException("AI service unavailable: " + e.getMessage(), HttpStatus.SERVICE_UNAVAILABLE);
    }
}

// PromptService.java
public String generateQuestions(String jobDescription) {
    if (jobDescription == null || jobDescription.isBlank()) {
        throw new ValidationException("Job description cannot be empty");
    }
    
    // Generate questions
}
```

---

### API Gateway Exception Handling

**Status**: ✅ **IMPLEMENTED**

**JWT Filter Exception Handling**:
```java
// JwtAuthenticationFilter.java
@Override
protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) {
    try {
        String token = extractToken(request);
        
        if (token != null && jwtService.validateToken(token)) {
            // Set authentication
        } else if (token != null) {
            throw new UnauthorizedException("Invalid or expired token");
        }
        
        chain.doFilter(request, response);
    } catch (UnauthorizedException e) {
        handleException(response, e, HttpStatus.UNAUTHORIZED);
    } catch (Exception e) {
        handleException(response, e, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}

private void handleException(HttpServletResponse response, Exception e, HttpStatus status) throws IOException {
    response.setStatus(status.value());
    response.setContentType("application/json");
    
    ApiResponse<Void> errorResponse = ApiResponse.<Void>builder()
        .success(false)
        .error(new ErrorDetails("GATEWAY_ERROR", e.getMessage(), LocalDateTime.now()))
        .build();
    
    response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
}
```

---

## 📊 Error Response Format (Standardized)

All services return the same error response structure:

```java
{
  "success": false,
  "data": null,
  "error": {
    "code": "ERROR_CODE",         // e.g., RESOURCE_NOT_FOUND, VALIDATION_ERROR
    "message": "Error message",    // Human-readable description
    "timestamp": "2025-12-10T10:30:00Z"
  },
  "message": "Brief error summary",
  "timestamp": "2025-12-10T10:30:00Z"
}
```

**ApiResponse.java**:
```java
@Data
@Builder
public class ApiResponse<T> {
    private boolean success;
    private T data;
    private ErrorDetails error;
    private String message;
    private LocalDateTime timestamp;
}
```

**ErrorDetails.java**:
```java
@Data
@AllArgsConstructor
public class ErrorDetails {
    private String code;
    private String message;
    private LocalDateTime timestamp;
}
```

---

## 🔍 Logging Strategy

### Exception Logging Levels

```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(ResourceNotFoundException ex) {
        log.warn("Resource not found: {}", ex.getMessage()); // WARN level
        // Return response
    }
    
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(ValidationException ex) {
        log.info("Validation error: {}", ex.getMessage()); // INFO level
        // Return response
    }
    
    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ApiResponse<Void>> handleUnauthorizedException(UnauthorizedException ex) {
        log.warn("Unauthorized access attempt: {}", ex.getMessage()); // WARN level
        // Return response
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception ex) {
        log.error("Unexpected error occurred", ex); // ERROR level with stack trace
        // Return generic error response
    }
}
```

---

## 🛡️ Security Considerations

### 1. **Never Expose Internal Details**
```java
// ❌ BAD - Exposes database structure
throw new Exception("Failed to insert into users table: duplicate key constraint violation on email column");

// ✅ GOOD - Generic user-facing message
throw new ValidationException("Email already exists");
```

### 2. **Sanitize SQL Errors**
```java
catch (DataIntegrityViolationException e) {
    log.error("Database error", e); // Log full error
    throw new BusinessException("Unable to complete operation", HttpStatus.CONFLICT); // Generic message
}
```

### 3. **Hide Stack Traces in Production**
```java
// Only log stack traces, never send to client
log.error("Unexpected error", ex);

return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
    .body(ApiResponse.<Void>builder()
        .success(false)
        .error(new ErrorDetails("INTERNAL_ERROR", "An unexpected error occurred", LocalDateTime.now()))
        .build());
```

---

## ✅ Exception Handling Checklist

### Per Service
- [x] Common module dependency added to `pom.xml`
- [x] Import `GlobalExceptionHandler` (automatic via `@RestControllerAdvice`)
- [x] Use appropriate exception types in service methods
- [x] Add validation before operations
- [x] Handle external API failures gracefully
- [x] Log exceptions with appropriate levels
- [x] Return consistent `ApiResponse<T>` format

### Global
- [x] `GlobalExceptionHandler` in common module
- [x] All HTTP status codes mapped correctly
- [x] Error response format standardized
- [x] Security: No internal details exposed
- [x] Logging configured properly
- [x] Exception classes documented

---

## 📈 Monitoring & Alerting

### Exception Metrics

**Track**:
- Exception count per type
- Most frequent error endpoints
- Error rate over time
- Slow exception patterns

**Tools**:
- Spring Boot Actuator metrics
- Prometheus + Grafana
- ELK Stack for log aggregation
- Sentry for error tracking

---

## 🚀 Best Practices

### 1. **Fail Fast**
```java
// Validate early, fail fast
if (id == null || id <= 0) {
    throw new ValidationException("Invalid ID: must be a positive number");
}
```

### 2. **Use Specific Exceptions**
```java
// ❌ Avoid generic exceptions
throw new RuntimeException("Error");

// ✅ Use specific exception types
throw new ResourceNotFoundException("Company not found with id: " + id);
```

### 3. **Provide Context**
```java
// ❌ Not helpful
throw new ValidationException("Invalid data");

// ✅ Descriptive and actionable
throw new ValidationException("Email format is invalid: must be a valid email address");
```

### 4. **Don't Swallow Exceptions**
```java
// ❌ Silent failure
try {
    riskyOperation();
} catch (Exception e) {
    // Ignored
}

// ✅ Log and re-throw or handle appropriately
try {
    riskyOperation();
} catch (IOException e) {
    log.error("Failed to perform risky operation", e);
    throw new BusinessException("Operation failed", HttpStatus.INTERNAL_SERVER_ERROR);
}
```

---

## 📞 Support

For exception handling questions:
- Review this guide
- Check `GlobalExceptionHandler.java` implementation
- See service-specific examples above
- Test with `run_all_tests.sh` (includes exception scenarios)

---

**Document Version**: 1.0  
**Last Updated**: December 10, 2025  
**Maintained By**: Development Team
