package com.jobassistant.auth.service;

import com.jobassistant.auth.dto.*;
import com.jobassistant.auth.entity.User;
import com.jobassistant.auth.repository.UserRepository;
import com.jobassistant.common.exception.BusinessException;
import com.jobassistant.common.exception.ResourceNotFoundException;
import com.jobassistant.common.exception.ValidationException;
import com.jobassistant.common.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    
    @Value("${jwt.expiration.ms}")
    private Long jwtExpirationMs;
    
    /**
     * Register a new user
     */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("User with this email already exists");
        }
        
        // Create user
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .currentRole(request.getCurrentRole())
                .yearsOfExperience(request.getYearsOfExperience())
                .preferredLocations(request.getPreferredLocations())
                .expectedCtc(request.getExpectedCtc())
                .build();
        
        user = userRepository.save(user);
        log.info("User registered successfully with ID: {}", user.getId());
        
        // Generate tokens
        String accessToken = jwtUtil.generateToken(user.getId(), user.getEmail());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId(), user.getEmail());
        
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtExpirationMs / 1000) // Convert to seconds
                .user(mapToUserDto(user))
                .build();
    }
    
    /**
     * Login user
     */
    public AuthResponse login(LoginRequest request) {
        log.info("User login attempt: {}", request.getEmail());
        
        // Find user
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ValidationException("Invalid email or password"));
        
        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ValidationException("Invalid email or password");
        }
        
        log.info("User logged in successfully: {}", user.getId());
        
        // Generate tokens
        String accessToken = jwtUtil.generateToken(user.getId(), user.getEmail());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId(), user.getEmail());
        
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtExpirationMs / 1000)
                .user(mapToUserDto(user))
                .build();
    }
    
    /**
     * Refresh access token
     */
    public AuthResponse refreshToken(String refreshToken) {
        log.info("Refreshing access token");
        
        try {
            // Validate refresh token
            String email = jwtUtil.extractUsername(refreshToken);
            Long userId = jwtUtil.extractUserId(refreshToken);
            
            if (jwtUtil.isTokenExpired(refreshToken)) {
                throw new BusinessException("INVALID_TOKEN", "Refresh token has expired");
            }
            
            // Find user
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", userId));
            
            // Generate new access token
            String newAccessToken = jwtUtil.generateToken(user.getId(), user.getEmail());
            
            return AuthResponse.builder()
                    .accessToken(newAccessToken)
                    .refreshToken(refreshToken) // Return same refresh token
                    .tokenType("Bearer")
                    .expiresIn(jwtExpirationMs / 1000)
                    .user(mapToUserDto(user))
                    .build();
            
        } catch (Exception e) {
            throw new BusinessException("INVALID_TOKEN", "Invalid refresh token");
        }
    }
    
    /**
     * Get user profile
     */
    public UserDto getUserProfile(Long userId) {
        log.info("Fetching user profile for ID: {}", userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        
        return mapToUserDto(user);
    }
    
    /**
     * Update user profile
     */
    @Transactional
    public UserDto updateUserProfile(Long userId, UpdateProfileRequest request) {
        log.info("Updating user profile for ID: {}", userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        
        // Update fields
        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        if (request.getCurrentRole() != null) {
            user.setCurrentRole(request.getCurrentRole());
        }
        if (request.getYearsOfExperience() != null) {
            user.setYearsOfExperience(request.getYearsOfExperience());
        }
        if (request.getPreferredLocations() != null) {
            user.setPreferredLocations(request.getPreferredLocations());
        }
        if (request.getExpectedCtc() != null) {
            user.setExpectedCtc(request.getExpectedCtc());
        }
        
        user = userRepository.save(user);
        log.info("User profile updated successfully");
        
        return mapToUserDto(user);
    }
    
    /**
     * Map User entity to UserDto
     */
    private UserDto mapToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .currentRole(user.getCurrentRole())
                .yearsOfExperience(user.getYearsOfExperience())
                .preferredLocations(user.getPreferredLocations())
                .expectedCtc(user.getExpectedCtc())
                .build();
    }
}
