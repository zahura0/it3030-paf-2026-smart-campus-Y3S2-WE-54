package com.smartcampus.campusops.service;

import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.smartcampus.campusops.model.Reservation;
import com.smartcampus.campusops.repository.ReservationRepository;

@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    public Reservation createReservation(Reservation reservation) {
        if (reservation.getStartTime() == null || reservation.getEndTime() == null) {
            throw new IllegalArgumentException("Start time and end time are required.");
        }
        if (!reservation.getStartTime().isBefore(reservation.getEndTime())) {
            throw new IllegalArgumentException("End time must be after start time.");
        }
        // Check for overlapping booking for the same resource and date
        if (reservationRepository.existsOverlappingReservation(
                reservation.getResource(), reservation.getDate(), reservation.getStartTime(), reservation.getEndTime())) {
            throw new IllegalArgumentException("This resource is already booked for the selected date and time range.");
        }
        return reservationRepository.save(reservation);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public List<Reservation> getReservationsByEmail(String email) {
        return reservationRepository.findByEmailOrderByDateAscTimeSlotAsc(email);
    }

    public List<Reservation> getReservationsByResource(String resource) {
        return reservationRepository.findByResource(resource);
    }

    public Reservation updateReservationStatus(Long bookingId, String newStatus, String rejectionReason) {
        Reservation reservation = reservationRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Reservation not found with ID: " + bookingId));
        reservation.setStatus(newStatus);
        if ("Rejected".equalsIgnoreCase(newStatus)) {
            reservation.setRejectionReason(rejectionReason != null ? rejectionReason.trim() : null);
        } else {
            reservation.setRejectionReason(null);
        }
        return reservationRepository.save(reservation);
    }

    public void cancelReservation(Long bookingId, String email) {
        Reservation reservation = reservationRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Reservation not found."));

        if (!Objects.equals(reservation.getEmail(), email)) {
            throw new IllegalArgumentException("You can only cancel your own reservation.");
        }

        reservationRepository.deleteById(bookingId);
    }
}
