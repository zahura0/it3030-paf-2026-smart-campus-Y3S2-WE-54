package com.smartcampus.campusops.controller;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.Booking;
import com.smartcampus.campusops.model.IncidentReport;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.BookingRepository;
import com.smartcampus.campusops.repository.IncidentReportRepository;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = "*")
public class IncidentReportController {

    private final IncidentReportRepository incidentReportRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    public IncidentReportController(
            IncidentReportRepository incidentReportRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            Cloudinary cloudinary
    ) {
        this.incidentReportRepository = incidentReportRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.cloudinary = cloudinary;
    }

    @GetMapping
    public ResponseEntity<?> getAllIncidents(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can access incident tickets");
        }

        return ResponseEntity.ok(incidentReportRepository.findAllByOrderByReportedAtDesc());
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyIncidents(Authentication authentication) {
        User user = getCurrentUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        return ResponseEntity.ok(incidentReportRepository.findByRequesterUserIdOrderByReportedAtDesc(user.getId()));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<?> createIncident(
            Authentication authentication,
            @RequestPart("incident") CreateIncidentRequest request,
            @RequestPart(value = "attachment", required = false) MultipartFile attachment
    ) {
        User user = getCurrentUser(authentication);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        if (request.bookingId() == null) {
            return ResponseEntity.badRequest().body("bookingId is required");
        }

        Optional<Booking> bookingOpt = bookingRepository.findByIdAndRequesterUserId(request.bookingId(), user.getId());
        if (bookingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Approved booking not found for this student");
        }

        Booking booking = bookingOpt.get();
        if (!"APPROVED".equalsIgnoreCase(booking.getStatus())) {
            return ResponseEntity.badRequest().body("Only approved reservations can be used for incident reports");
        }

        if (incidentReportRepository.existsByBookingIdAndRequesterUserId(booking.getId(), user.getId())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("An incident report already exists for this reservation");
        }

        LocalDateTime occurredAt;
        try {
            occurredAt = LocalDateTime.parse(normalize(request.incidentOccurredAt()));
        } catch (DateTimeParseException ex) {
            return ResponseEntity.badRequest().body("incidentOccurredAt must be a valid date-time");
        }

        String description = normalize(request.description());
        if (description.isBlank()) {
            return ResponseEntity.badRequest().body("description is required");
        }

        String attachmentUrl = "";
        if (attachment != null && !attachment.isEmpty()) {
            try {
                Map uploadResult = cloudinary.uploader().upload(attachment.getBytes(), Map.of());
                Object secureUrl = uploadResult.get("secure_url");
                attachmentUrl = secureUrl == null ? "" : secureUrl.toString();
            } catch (IOException ex) {
                return ResponseEntity.badRequest().body("Failed to upload incident attachment");
            }
        }

        IncidentReport incidentReport = new IncidentReport();
        incidentReport.setIncidentCode(generateIncidentCode());
        incidentReport.setBookingId(booking.getId());
        incidentReport.setBookingCode(defaultText(booking.getBookingCode(), ""));
        incidentReport.setResourceId(booking.getResourceId());
        incidentReport.setResourceCode(defaultText(booking.getResourceCode(), ""));
        incidentReport.setResourceName(defaultText(booking.getResourceName(), "Resource"));
        incidentReport.setRequesterUserId(user.getId());
        incidentReport.setStudentName(defaultText(user.getFullName(), booking.getStudentName()));
        incidentReport.setStudentId(defaultText(user.getStudentId(), booking.getStudentId()));
        incidentReport.setStudentEmail(defaultText(user.getStudentEmail(), booking.getStudentEmail()));
        incidentReport.setFaculty(defaultText(user.getFaculty(), booking.getFaculty()));
        incidentReport.setContactNumber(defaultText(user.getContactNumber(), "N/A"));
        incidentReport.setIncidentOccurredAt(occurredAt);
        incidentReport.setDescription(description);
        incidentReport.setAttachmentUrl(attachmentUrl);
        incidentReport.setStatus("OPEN");
        incidentReport.setReportedAt(LocalDateTime.now());

        return ResponseEntity.status(HttpStatus.CREATED).body(incidentReportRepository.save(incidentReport));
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

    private String generateIncidentCode() {
        return "INC-" + System.currentTimeMillis();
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

    public record CreateIncidentRequest(Long bookingId, String incidentOccurredAt, String description) {}
}