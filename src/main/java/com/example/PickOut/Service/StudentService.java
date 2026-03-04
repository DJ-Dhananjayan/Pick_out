package com.example.PickOut.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;

import com.example.PickOut.Model.*;
import com.example.PickOut.Repository.*;
import com.example.PickOut.Security.JwtUtil;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final SkillRepository skillRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final EmailService emailService;

    public Student createStudent(Student student) {
        if (student.getSkills() != null) {
            Set<Skill> managedSkills = student.getSkills().stream()
                    .map(skill -> {
                        if (skill.getId() != null) {
                            return skillRepository.findById(skill.getId())
                                    .orElseThrow(() -> new RuntimeException("Skill not found"));
                        } else if (skill.getName() != null) {
                            return skillRepository.findByName(skill.getName())
                                    .orElseGet(() -> skillRepository.save(skill));
                        }
                        return skill;
                    })
                    .collect(Collectors.toSet());
            student.setSkills(managedSkills);
        }
        return studentRepository.save(student);
    }

    public Student registerStudent(Student student) {
        if (studentRepository.findByEmail(student.getEmail()).isPresent()) {
            throw new RuntimeException("Email already in use");
        }
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        return createStudent(student);
    }

    public Map<String, Object> loginStudent(String email, String password) {
        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No account found with this email address"));

        if (!passwordEncoder.matches(password, student.getPassword())) {
            throw new RuntimeException("Incorrect password. Please try again.");
        }

        String token = jwtUtil.generateToken(student.getId(), student.getEmail());
        return Map.of("student", student, "token", token);
    }

    /** Generates a 6-digit OTP, saves it, and sends it via email */
    @Transactional
    public void initiatePasswordReset(String email) {
        studentRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No account found with this email address"));

        // Delete any existing tokens for this email
        resetTokenRepository.deleteByEmail(email);

        // Generate 6-digit OTP
        String otp = String.format("%06d", new Random().nextInt(999999));

        PasswordResetToken token = new PasswordResetToken();
        token.setEmail(email);
        token.setOtp(otp);
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        token.setUsed(false);
        resetTokenRepository.save(token);

        emailService.sendOtpEmail(email, otp);
    }

    /** Validates OTP and updates password */
    @Transactional
    public void resetPassword(String email, String otp, String newPassword) {
        PasswordResetToken token = resetTokenRepository
                .findByEmailAndOtpAndUsedFalse(email, otp)
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP. Please request a new code."));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            resetTokenRepository.delete(token);
            throw new RuntimeException("OTP has expired. Please request a new code.");
        }

        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        student.setPassword(passwordEncoder.encode(newPassword));
        studentRepository.save(student);

        token.setUsed(true);
        resetTokenRepository.save(token);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
    }

    public Student updateStudent(Long id, Student studentDetails) {
        Student student = getStudentById(id);
        student.setName(studentDetails.getName());
        student.setDepartment(studentDetails.getDepartment());
        student.setEmail(studentDetails.getEmail());
        student.setPhone(studentDetails.getPhone());
        if (studentDetails.getLinkedinUrl() != null) student.setLinkedinUrl(studentDetails.getLinkedinUrl());
        if (studentDetails.getGithubUrl() != null) student.setGithubUrl(studentDetails.getGithubUrl());

        if (studentDetails.getSkills() != null) {
            Set<Skill> managedSkills = studentDetails.getSkills().stream()
                    .map(skill -> {
                        if (skill.getId() != null) {
                            return skillRepository.findById(skill.getId())
                                    .orElseThrow(() -> new RuntimeException("Skill not found"));
                        } else if (skill.getName() != null) {
                            return skillRepository.findByName(skill.getName())
                                    .orElseGet(() -> skillRepository.save(skill));
                        }
                        return skill;
                    })
                    .collect(Collectors.toSet());
            student.setSkills(managedSkills);
        }

        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }
}