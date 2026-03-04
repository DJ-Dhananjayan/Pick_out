package com.example.PickOut.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.example.PickOut.Model.*;
import com.example.PickOut.Repository.*;
import com.example.PickOut.Service.*;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@CrossOrigin
public class ApplicationController {

    private final ApplicationService applicationService;
    private final RequirementService requirementService;
    private final ApplicationRepository applicationRepository;

    /** Apply: uses JWT studentId automatically — no spoofing possible */
    @PostMapping("/apply")
    public ResponseEntity<?> apply(@RequestBody Map<String, Object> payload, Authentication auth) {
        Long studentId = (Long) auth.getCredentials();
        Long requirementId = Long.valueOf(payload.get("requirementId").toString());
        return ResponseEntity.ok(applicationService.apply(studentId, requirementId, null, null));
    }

    /** My applications: only returns applications for the authenticated user */
    @GetMapping("/my-applications")
    public ResponseEntity<List<Application>> getMyApplications(Authentication auth) {
        Long studentId = (Long) auth.getCredentials();
        return ResponseEntity.ok(applicationService.getMyApplications(studentId));
    }

    /**
     * Public: applicant COUNT only — visible to all authenticated users.
     * Post owner sees count, others see count but NOT names.
     */
    @GetMapping("/count/{requirementId}")
    public ResponseEntity<Map<String, Object>> getApplicantCount(@PathVariable Long requirementId) {
        long count = applicationRepository.countByRequirementId(requirementId);
        return ResponseEntity.ok(Map.of("count", count, "requirementId", requirementId));
    }

    /** Applications for a post: FULL details — only the post owner can see applicants */
    @GetMapping("/post/{requirementId}")
    public ResponseEntity<?> getApplicationsForPost(
            @PathVariable Long requirementId,
            Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        Requirement req = requirementService.getRequirementById(requirementId);
        if (!req.getStudent().getId().equals(requesterId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied: you are not the owner of this post"));
        }
        return ResponseEntity.ok(applicationService.getApplicationsForPost(requirementId));
    }

    /** Update application status: only post owner can accept/reject */
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        Application app = applicationService.getById(id);
        if (!app.getRequirement().getStudent().getId().equals(requesterId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }
        String status = payload.get("status");
        if (!List.of("ACCEPTED", "REJECTED", "APPLIED").contains(status)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status. Use: ACCEPTED, REJECTED"));
        }
        return ResponseEntity.ok(applicationService.updateStatus(id, status));
    }
}
