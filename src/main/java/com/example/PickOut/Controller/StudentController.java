package com.example.PickOut.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.example.PickOut.Model.*;
import com.example.PickOut.Service.*;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@CrossOrigin
public class StudentController {

    private final StudentService studentService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Student student) {
        try {
            return ResponseEntity.ok(studentService.registerStudent(student));
        } catch (RuntimeException ex) {
            String msg = ex.getMessage();
            if (msg != null && msg.contains("Email already")) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "This email is already registered. Please sign in instead."));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", msg != null ? msg : "Registration failed"));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }
        try {
            return ResponseEntity.ok(studentService.loginStudent(email.trim().toLowerCase(), password));
        } catch (RuntimeException ex) {
            String msg = ex.getMessage() != null ? ex.getMessage() : "Invalid credentials";
            // Wrong password → 401 Unauthorized; other errors → 400
            HttpStatus status = msg.contains("Incorrect password") ? HttpStatus.UNAUTHORIZED : HttpStatus.BAD_REQUEST;
            return ResponseEntity.status(status).body(Map.of("error", msg));
        }
    }


    /** Step 1: Request OTP — sends email with 6-digit code */
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }
        studentService.initiatePasswordReset(email.trim().toLowerCase());
        // Always return success to prevent email enumeration
        return ResponseEntity.ok(Map.of("message", "If an account with this email exists, a reset code has been sent."));
    }

    /** Step 2: Verify OTP + set new password */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp = body.get("otp");
        String newPassword = body.get("newPassword");

        if (email == null || otp == null || newPassword == null ||
                email.isBlank() || otp.isBlank() || newPassword.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email, OTP, and new password are required"));
        }
        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters"));
        }

        studentService.resetPassword(email.trim().toLowerCase(), otp.trim(), newPassword);
        return ResponseEntity.ok(Map.of("message", "Password reset successfully. You can now sign in."));
    }

    /** Get current user's profile (from JWT) */
    @GetMapping("/me")
    public ResponseEntity<Student> getMe(Authentication auth) {
        Long studentId = (Long) auth.getCredentials();
        return ResponseEntity.ok(studentService.getStudentById(studentId));
    }

    @GetMapping
    public ResponseEntity<List<Student>> getAll() {
        return ResponseEntity.ok(studentService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getById(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.getStudentById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Student student, Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        if (!requesterId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied: you can only update your own profile"));
        }
        return ResponseEntity.ok(studentService.updateStudent(id, student));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        if (!requesterId.equals(id)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }
        studentService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("message", "Account deleted"));
    }
}