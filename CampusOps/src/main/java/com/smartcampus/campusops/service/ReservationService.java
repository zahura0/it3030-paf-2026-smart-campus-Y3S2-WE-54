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
        // Check for double booking
        if (reservationRepository.existsByResourceAndDateAndTimeSlot(
                reservation.getResource(), reservation.getDate(), reservation.getTimeSlot())) {
            throw new IllegalArgumentException("This resource is already booked for the selected date and time slot.");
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

    public void cancelReservation(Long bookingId, String email) {
        Reservation reservation = reservationRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Reservation not found."));

        if (!Objects.equals(reservation.getEmail(), email)) {
            throw new IllegalArgumentException("You can only cancel your own reservation.");
        }

        reservationRepository.deleteById(bookingId);
    }
}