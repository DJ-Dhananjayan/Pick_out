package com.example.PickOut.Controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Maps RuntimeException messages to appropriate HTTP status codes.
     * All user-facing error messages return a clean JSON { "error": "..." }
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntime(RuntimeException ex) {
        String msg = ex.getMessage() != null ? ex.getMessage() : "An unexpected error occurred";

        HttpStatus status = HttpStatus.BAD_REQUEST; // Default to 400 for business rule violations

        if (msg.contains("not found") || msg.contains("Not found")
                || msg.contains("No account found")) {
            // Wrong email or resource missing — 400 (not 404, to avoid user enumeration on login)
            status = HttpStatus.BAD_REQUEST;
        } else if (msg.contains("already") || msg.contains("duplicate")
                || msg.contains("Already applied")) {
            status = HttpStatus.CONFLICT; // 409
        } else if (msg.contains("Access denied") || msg.contains("Unauthorized")
                || msg.contains("not the owner")) {
            status = HttpStatus.FORBIDDEN; // 403
        } else if (msg.contains("Invalid") || msg.contains("expired")
                || msg.contains("OTP") || msg.contains("Incorrect password")) {
            status = HttpStatus.BAD_REQUEST; // 400
        } else if (msg.contains("Email already in use")) {
            status = HttpStatus.CONFLICT; // 409
        }

        return ResponseEntity.status(status).body(Map.of("error", msg));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException ex) {
        String errors = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", errors));
    }

    /**
     * Catch-all for truly unexpected errors — returns generic 500.
     * This should NOT catch business logic RuntimeExceptions (those are caught above).
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Something went wrong. Please try again."));
    }
}
