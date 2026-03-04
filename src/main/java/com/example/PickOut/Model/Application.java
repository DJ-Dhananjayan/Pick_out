package com.example.PickOut.Model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    @JsonIgnoreProperties({"skills", "password"}) // Avoid infinite recursion and hiding sensitive data
    private Student student;

    @ManyToOne
    @JoinColumn(name = "requirement_id")
    @JsonIgnoreProperties("student")
    private Requirement requirement;

    private String status; // APPLIED, ACCEPTED, REJECTED
    private String linkedinUrl;
    private String githubUrl;
    
    private LocalDateTime appliedAt;

    @PrePersist
    protected void onCreate() {
        this.appliedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = "APPLIED";
        }
    }
}
