package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.model.Incident;
import com.smartcampus.campusops.model.TechnicianNote;
import com.smartcampus.campusops.repository.IncidentRepository;
import com.smartcampus.campusops.repository.UserRepository;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/incidents")
@CrossOrigin(origins = "*")
public class IncidentController {

    @Autowired
    private IncidentRepository incidentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private Cloudinary cloudinary;

    // Get all incidents (Admin)
    @GetMapping
    public ResponseEntity<List<Incident>> getAllIncidents() {
        return ResponseEntity.ok(incidentRepository.findAll());
    }

    // Get incidents by student ID
    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Incident>> getIncidentsByStudent(@PathVariable String studentId) {
        return ResponseEntity.ok(incidentRepository.findByStudentId(studentId));
    }

    // Get incident by ID
    @GetMapping("/{id}")
    public ResponseEntity<Incident> getIncidentById(@PathVariable Long id) {
        Optional<Incident> incident = incidentRepository.findById(id);
        return incident.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    // Create new incident (Student)
    @PostMapping
    public ResponseEntity<?> createIncident(
            @RequestParam("studentId") String studentId,
            @RequestParam("studentName") String studentName,
            @RequestParam("studentEmail") String studentEmail,
            @RequestParam("faculty") String faculty,
            @RequestParam("resourceId") String resourceId,
            @RequestParam("resourceName") String resourceName,
            @RequestParam("incidentType") String incidentType,
            @RequestParam("description") String description,
            @RequestParam("severity") String severity,
            @RequestParam(value = "images", required = false) MultipartFile[] images) throws IOException {

        Incident.Severity sev = Incident.Severity.valueOf(severity);

        List<String> imageUrls = null;
        if (images != null && images.length > 0) {
            imageUrls = uploadImages(images);
        }

        Incident incident = new Incident(studentId, studentName, studentEmail, faculty,
                                       resourceId, resourceName, incidentType, description,
                                       imageUrls, LocalDate.now(), sev);

        Incident saved = incidentRepository.save(incident);
        return ResponseEntity.ok(saved);
    }

    // Update incident status (Admin)
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Incident> opt = incidentRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        Incident incident = opt.get();
        incident.setStatus(Incident.Status.valueOf(body.get("status")));
        incidentRepository.save(incident);
        return ResponseEntity.ok(incident);
    }

    // Assign technician (Admin)
    @PutMapping("/{id}/technician")
    public ResponseEntity<?> assignTechnician(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Incident> opt = incidentRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        Incident incident = opt.get();
        incident.setAssignedTechnician(body.get("technicianId"));
        incidentRepository.save(incident);
        return ResponseEntity.ok(incident);
    }

    // Add technician note (Admin/Technician)
    @PostMapping("/{id}/notes")
    public ResponseEntity<?> addTechnicianNote(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Incident> opt = incidentRepository.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();

        Incident incident = opt.get();
        TechnicianNote note = new TechnicianNote(
            body.get("author"),
            body.get("note"),
            LocalDateTime.now()
        );

        if (incident.getTechnicianNotes() == null) {
            incident.setTechnicianNotes(List.of(note));
        } else {
            incident.getTechnicianNotes().add(note);
        }

        incidentRepository.save(incident);
        return ResponseEntity.ok(incident);
    }

    private List<String> uploadImages(MultipartFile[] images) throws IOException {
        List<String> urls = new java.util.ArrayList<>();
        for (MultipartFile image : images) {
            if (!image.isEmpty()) {
                Map uploadResult = cloudinary.uploader().upload(image.getBytes(),
                    ObjectUtils.asMap("folder", "campus-incidents"));
                urls.add((String) uploadResult.get("secure_url"));
            }
        }
        return urls;
    }
}