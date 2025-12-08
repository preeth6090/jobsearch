package com.jobassistant.common.exception;

/**
 * Exception thrown when user is not authorized to access a resource
 */
public class UnauthorizedException extends BusinessException {

    public UnauthorizedException(String message) {
        super("UNAUTHORIZED", message);
    }

    public UnauthorizedException() {
        super("UNAUTHORIZED", "You are not authorized to access this resource");
    }
}
