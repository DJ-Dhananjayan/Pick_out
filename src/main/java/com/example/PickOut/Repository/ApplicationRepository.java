package com.example.PickOut.Repository;

import com.example.PickOut.Model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByStudentId(Long studentId);
    List<Application> findByRequirementId(Long requirementId);
    boolean existsByStudentIdAndRequirementId(Long studentId, Long requirementId);
    long countByRequirementId(Long requirementId);
}

