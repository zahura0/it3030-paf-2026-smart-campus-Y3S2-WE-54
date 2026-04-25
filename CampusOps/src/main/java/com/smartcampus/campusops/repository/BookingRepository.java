package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByOrderByRequestedAtDesc();
    List<Booking> findByStudentEmailOrderByRequestedAtDesc(String studentEmail);
    java.util.Optional<Booking> findByIdAndRequesterUserId(Long id, Long requesterUserId);
    boolean existsByResourceId(Long resourceId);

    boolean existsByResourceIdAndDateAndStartTimeLessThanAndEndTimeGreaterThanAndStatusIn(
            Long resourceId,
            LocalDate date,
            LocalTime endTime,
            LocalTime startTime,
            Collection<String> statuses
    );
}
