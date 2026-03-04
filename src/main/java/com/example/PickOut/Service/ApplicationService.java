package com.example.PickOut.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

import com.example.PickOut.Model.*;
import com.example.PickOut.Repository.*;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final RequirementsRepository requirementRepository;

    /**
     * Apply to a requirement.
     * LinkedIn and GitHub URLs are automatically taken from the Student's saved profile.
     * The applicant cannot change them per application — they are the profile values.
     */
    public Application apply(Long studentId, Long requirementId,
                              String ignoredLinkedIn, String ignoredGitHub) {
        if (applicationRepository.existsByStudentIdAndRequirementId(studentId, requirementId)) {
            throw new RuntimeException("Already applied to this requirement");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Requirement requirement = requirementRepository.findById(requirementId)
                .orElseThrow(() -> new RuntimeException("Requirement not found"));

        Application application = new Application();
        application.setStudent(student);
        application.setRequirement(requirement);
        // Always use the student's saved profile links — not editable per application
        application.setLinkedinUrl(student.getLinkedinUrl());
        application.setGithubUrl(student.getGithubUrl());

        return applicationRepository.save(application);
    }

    public Application getById(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));
    }

    public List<Application> getMyApplications(Long studentId) {
        return applicationRepository.findByStudentId(studentId);
    }

    public List<Application> getApplicationsForPost(Long requirementId) {
        return applicationRepository.findByRequirementId(requirementId);
    }

    public Application updateStatus(Long applicationId, String status) {
        Application app = getById(applicationId);
        app.setStatus(status);
        return applicationRepository.save(app);
    }
}
