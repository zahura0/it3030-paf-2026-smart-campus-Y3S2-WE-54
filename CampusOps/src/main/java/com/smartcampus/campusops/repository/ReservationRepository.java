package com.smartcampus.campusops.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.smartcampus.campusops.model.Reservation;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM Reservation r " +
           "WHERE r.resource = :resource AND r.date = :date " +
           "AND r.startTime < :endTime AND r.endTime > :startTime")
    boolean existsOverlappingReservation(
            @Param("resource") String resource,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime);

    // Find all reservations
    List<Reservation> findAll();

    // Find reservations by email
    List<Reservation> findByEmail(String email);

    // Find reservations by resource
    List<Reservation> findByResource(String resource);

    // Find reservations by email ordered by date then time
    List<Reservation> findByEmailOrderByDateAscTimeSlotAsc(String email);
}