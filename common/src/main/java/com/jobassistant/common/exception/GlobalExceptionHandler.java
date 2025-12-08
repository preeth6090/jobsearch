package com.jobassistant.common.exception;

import com.jobassistant.common.dto.ApiResponse;
import com.jobassistant.common.dto.ErrorDetails;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Global exception handler for all REST controllers
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

        private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

        /**
         * Handle resource not found exceptions
         */
        @ExceptionHandler(ResourceNotFoundException.class)
        public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(ResourceNotFoundException ex) {
                logger.warn("Resource not found: {}", ex.getMessage());

                ErrorDetails error = ErrorDetails.builder()
                                .code(ex.getErrorCode())
                                .message(ex.getMessage())
                                .build();

                return ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(ApiResponse.error(error));
        }

        /**
         * Handle unauthorized exceptions
         */
        @ExceptionHandler(UnauthorizedException.class)
        public ResponseEntity<ApiResponse<Void>> handleUnauthorizedException(UnauthorizedException ex) {
                logger.warn("Unauthorized access: {}", ex.getMessage());

                ErrorDetails error = ErrorDetails.builder()
                                .code(ex.getErrorCode())
                                .message(ex.getMessage())
                                .build();

                return ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .body(ApiResponse.error(error));
        }

        /**
         * Handle validation exceptions
         */
        @ExceptionHandler(ValidationException.class)
        public ResponseEntity<ApiResponse<Void>> handleValidationException(ValidationException ex) {
                logger.warn("Validation error: {}", ex.getMessage());

                ErrorDetails error = ErrorDetails.builder()
                                .code(ex.getErrorCode())
                                .message(ex.getMessage())
                                .details(ex.getValidationErrors())
                                .build();

                return ResponseEntity
                                .status(HttpStatus.BAD_REQUEST)
                                .body(ApiResponse.error(error));
        }

        /**
         * Handle Spring validation errors
         */
        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ApiResponse<Void>> handleMethodArgumentNotValid(MethodArgumentNotValidException ex) {
                List<String> errors = ex.getBindingResult()
                                .getFieldErrors()
                                .stream()
                                .map(FieldError::getDefaultMessage)
                                .collect(Collectors.toList());

                logger.warn("Validation failed: {}", errors);

                ErrorDetails error = ErrorDetails.builder()
                                .code("VALIDATION_ERROR")
                                .message("Validation failed")
                                .details(errors)
                                .build();

                return ResponseEntity
                                .status(HttpStatus.BAD_REQUEST)
                                .body(ApiResponse.error(error));
        }

        /**
         * Handle business exceptions
         */
        @ExceptionHandler(BusinessException.class)
        public ResponseEntity<ApiResponse<Void>> handleBusinessException(BusinessException ex) {
                logger.error("Business error: {}", ex.getMessage(), ex);

                ErrorDetails error = ErrorDetails.builder()
                                .code(ex.getErrorCode())
                                .message(ex.getMessage())
                                .build();

                return ResponseEntity
                                .status(HttpStatus.BAD_REQUEST)
                                .body(ApiResponse.error(error));
        }

        /**
         * Handle all other exceptions
         */
        @ExceptionHandler(Exception.class)
        public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception e) {
                logger.error("Unexpected error occurred", e); // Ensure logged with slf4j
                e.printStackTrace(); // Force print to stderr for debug
                return new ResponseEntity<>(
                                ApiResponse.error(
                                                "INTERNAL_SERVER_ERROR",
                                                "An unexpected error occurred. Please try again later."),
                                HttpStatus.INTERNAL_SERVER_ERROR);
        }
}
