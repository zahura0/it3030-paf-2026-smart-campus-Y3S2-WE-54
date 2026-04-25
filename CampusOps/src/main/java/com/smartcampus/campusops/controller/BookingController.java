package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.model.Booking;
import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.BookingRepository;
import com.smartcampus.campusops.repository.ResourceRepository;
import com.smartcampus.campusops.repository.UserRepository;
import com.smartcampus.campusops.service.BookingEmailService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final BookingEmailService bookingEmailService;

    public BookingController(
            BookingRepository bookingRepository,
            ResourceRepository resourceRepository,
            UserRepository userRepository,
            BookingEmailService bookingEmailService
    ) {
        this.bookingRepository = bookingRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.bookingEmailService = bookingEmailService;
    }

    @GetMapping
    public ResponseEntity<?> getAllBookings(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can access all bookings");
        }
        return ResponseEntity.ok(bookingRepository.findAllByOrderByRequestedAtDesc());
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(Authentication authentication) {
        User user = getCurrentUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        return ResponseEntity.ok(bookingRepository.findByStudentEmailOrderByRequestedAtDesc(user.getStudentEmail()));
    }

    @PostMapping
    public ResponseEntity<?> createBooking(Authentication authentication, @RequestBody CreateBookingRequest request) {
        User user = getCurrentUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        if (!"APPROVED".equalsIgnoreCase(user.getApplicationStatus()) || !"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Your account must be approved and active to create bookings");
        }

        if (request.resourceId() == null) {
            return ResponseEntity.badRequest().body("resourceId is required");
        }

        Optional<Resource> resourceOpt = resourceRepository.findById(request.resourceId());
        if (resourceOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Resource not found");
        }

        Resource resource = resourceOpt.get();
        if (!"AVAILABLE".equalsIgnoreCase(resource.getStatus())) {
            return ResponseEntity.badRequest().body("This resource is currently not available");
        }

        LocalDate date;
        LocalTime startTime;
        LocalTime endTime;

        try {
            date = LocalDate.parse(request.date());
            startTime = LocalTime.parse(request.startTime());
            endTime = LocalTime.parse(request.endTime());
        } catch (DateTimeParseException ex) {
            return ResponseEntity.badRequest().body("Invalid date or time format");
        }

        if (!endTime.isAfter(startTime)) {
            return ResponseEntity.badRequest().body("End time must be after start time");
        }

        String purpose = request.purpose() == null ? "" : request.purpose().trim();
        if (purpose.isBlank()) {
            return ResponseEntity.badRequest().body("purpose is required");
        }

        int participants = request.participants() == null ? 1 : request.participants();
        if (participants <= 0) {
            return ResponseEntity.badRequest().body("participants must be greater than zero");
        }

        if (resource.getCapacity() != null && participants > resource.getCapacity()) {
            return ResponseEntity.badRequest().body("participants exceed this resource capacity");
        }

        boolean hasConflict = bookingRepository.existsByResourceIdAndDateAndStartTimeLessThanAndEndTimeGreaterThanAndStatusIn(
                resource.getId(),
                date,
                endTime,
                startTime,
                List.of("APPROVED", "PENDING")
        );

        Booking booking = new Booking();
        booking.setBookingCode(generateBookingCode());
        booking.setResourceId(resource.getId());
        booking.setResourceCode(resource.getResourceCode());
        booking.setResourceName(resource.getName());
        booking.setCategory(resource.getCategory());
        booking.setBuilding(resource.getBuilding());
        booking.setFloor(resource.getFloor());
        booking.setRequesterUserId(user.getId());
        booking.setStudentName(defaultText(user.getFullName(), "Student"));
        booking.setStudentId(defaultText(user.getStudentId(), ""));
        booking.setStudentEmail(defaultText(user.getStudentEmail(), ""));
        booking.setFaculty(defaultText(user.getFaculty(), ""));
        booking.setDate(date);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setPurpose(purpose);
        booking.setParticipants(participants);
        booking.setStatus(hasConflict ? "CONFLICT" : "PENDING");
        booking.setRequestedAt(LocalDateTime.now());

        return ResponseEntity.status(HttpStatus.CREATED).body(bookingRepository.save(booking));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateBookingStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody BookingStatusRequest request
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can update booking status");
        }

        Optional<Booking> bookingOpt = bookingRepository.findById(id);
        if (bookingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Booking not found");
        }

        String status = normalize(request.status()).toUpperCase();
        if (!List.of("PENDING", "APPROVED", "CONFLICT", "COMPLETED", "CANCELLED").contains(status)) {
            return ResponseEntity.badRequest().body("Invalid booking status");
        }

        Booking booking = bookingOpt.get();
        String previousStatus = booking.getStatus();
        booking.setStatus(status);

        String note = normalize(request.adminNote());
        if (!note.isBlank()) {
            booking.setAdminNote(note);
        }

        Booking savedBooking = bookingRepository.save(booking);

        if (!"APPROVED".equalsIgnoreCase(previousStatus) && "APPROVED".equalsIgnoreCase(status)) {
            bookingEmailService.sendBookingApprovedEmail(savedBooking);
        }

        return ResponseEntity.ok(savedBooking);
    }

    private String generateBookingCode() {
        return "BK-" + System.currentTimeMillis();
    }

    private User getCurrentUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return null;
        }
        return userRepository.findByStudentEmail(authentication.getName());
    }

    private boolean isAdmin(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return user != null && "ADMIN".equalsIgnoreCase(user.getRole());
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        return value.trim();
    }

    private String defaultText(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return value;
    }

    public record CreateBookingRequest(
            Long resourceId,
            String date,
            String startTime,
            String endTime,
            String purpose,
            Integer participants
    ) {}

    public record BookingStatusRequest(String status, String adminNote) {}
}
