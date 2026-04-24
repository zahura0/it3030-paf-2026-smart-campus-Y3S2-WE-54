package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {
    List<Incident> findByStudentId(String studentId);
    List<Incident> findByStatus(Incident.Status status);
    List<Incident> findByAssignedTechnician(String assignedTechnician);
}