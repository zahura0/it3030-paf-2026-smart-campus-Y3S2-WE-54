package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.IncidentReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {
    List<IncidentReport> findAllByOrderByReportedAtDesc();
    List<IncidentReport> findByRequesterUserIdOrderByReportedAtDesc(Long requesterUserId);
    boolean existsByBookingIdAndRequesterUserId(Long bookingId, Long requesterUserId);
    boolean existsByResourceId(Long resourceId);
}