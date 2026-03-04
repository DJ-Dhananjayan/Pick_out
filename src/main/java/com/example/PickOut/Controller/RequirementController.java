package com.example.PickOut.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import com.example.PickOut.Model.*;
import com.example.PickOut.Service.*;

@RestController
@RequestMapping("/api/requirements")
@CrossOrigin
@RequiredArgsConstructor
public class RequirementController {

    private final RequirementService requirementService;

    /**
     * Secure POST — student ID comes from JWT token, NOT the URL.
     * This prevents one user from posting as another user.
     */
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Requirement requirement, Authentication auth) {
        Long studentId = (Long) auth.getCredentials();
        return ResponseEntity.ok(requirementService.createRequirement(requirement, studentId));
    }

    /**
     * Legacy endpoint kept for backward compatibility but protected:
     * the studentId in path must match the authenticated user.
     */
    @PostMapping("/{studentId}")
    public ResponseEntity<?> createLegacy(@RequestBody Requirement requirement,
                                          @PathVariable Long studentId,
                                          Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        if (!requesterId.equals(studentId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied: you cannot post on behalf of another user"));
        }
        return ResponseEntity.ok(requirementService.createRequirement(requirement, studentId));
    }

    @GetMapping
    public ResponseEntity<List<Requirement>> getAll() {
        return ResponseEntity.ok(requirementService.getAllRequirements());
    }

    @GetMapping("/open")
    public ResponseEntity<List<Requirement>> getOpen() {
        return ResponseEntity.ok(requirementService.getOpenRequirements());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Requirement> getById(@PathVariable Long id) {
        return ResponseEntity.ok(requirementService.getRequirementById(id));
    }

    @GetMapping("/check/{studentId}/{requirementId}")
    public ResponseEntity<Map<String, Object>> checkEligibility(@PathVariable Long studentId,
                                                                @PathVariable Long requirementId) {
        boolean eligible = requirementService.checkEligibility(studentId, requirementId);
        return ResponseEntity.ok(Map.of(
                "eligible", eligible,
                "message", eligible ? "You are eligible for this requirement" : "You don't have the required skills"
        ));
    }

    @GetMapping("/eligible-students/{requirementId}")
    public ResponseEntity<List<Student>> getEligibleStudents(@PathVariable Long requirementId) {
        return ResponseEntity.ok(requirementService.findEligibleStudents(requirementId));
    }

    @GetMapping("/eligible-for/{studentId}")
    public ResponseEntity<List<Requirement>> getEligibleRequirements(@PathVariable Long studentId) {
        return ResponseEntity.ok(requirementService.findEligibleRequirements(studentId));
    }

    /** Close a post — only the owner can close it */
    @PutMapping("/close/{id}")
    public ResponseEntity<?> close(@PathVariable Long id, Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        Requirement req = requirementService.getRequirementById(id);
        if (!req.getStudent().getId().equals(requesterId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied: you are not the owner of this post"));
        }
        requirementService.closeRequirement(id);
        return ResponseEntity.ok(Map.of("message", "Requirement closed"));
    }

    /** Soft delete — only the owner can delete their post */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        Requirement req = requirementService.getRequirementById(id);
        if (!req.getStudent().getId().equals(requesterId)) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied: you are not the owner of this post"));
        }
        requirementService.softDeleteRequirement(id);
        return ResponseEntity.ok(Map.of("message", "Post deleted"));
    }

    @GetMapping("/my-requirements/{studentId}")
    public ResponseEntity<List<Requirement>> getMyRequirements(@PathVariable Long studentId,
                                                               Authentication auth) {
        Long requesterId = (Long) auth.getCredentials();
        // Allow only the authenticated user to see their own requirements
        if (!requesterId.equals(studentId)) {
            return ResponseEntity.status(403).body(null);
        }
        return ResponseEntity.ok(requirementService.getMyRequirements(studentId));
    }
}