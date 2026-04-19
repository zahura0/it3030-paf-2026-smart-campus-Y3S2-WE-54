package com.smartcampus.campusops.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartcampus.campusops.model.Reservation;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    // Check if a reservation exists for the same resource, date, and time slot
    boolean existsByResourceAndDateAndTimeSlot(String resource, LocalDate date, String timeSlot);

    // Find all reservations
    List<Reservation> findAll();

    // Find reservations by email
    List<Reservation> findByEmail(String email);

    // Find reservations by resource
    List<Reservation> findByResource(String resource);

    // Find reservations by email ordered by date then time
    List<Reservation> findByEmailOrderByDateAscTimeSlotAsc(String email);
}