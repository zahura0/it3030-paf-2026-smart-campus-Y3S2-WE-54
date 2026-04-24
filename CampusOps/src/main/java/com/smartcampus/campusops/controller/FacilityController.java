package com.smartcampus.campusops.controller;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.Facility;
import com.smartcampus.campusops.repository.FacilityRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// Allow frontend requests from any origin 
@RestController
@RequestMapping("/api/facilities")
@CrossOrigin(origins = "*")
public class FacilityController {

    // Repository object for DB operations 
    private final FacilityRepository facilityRepository;
    private final Cloudinary cloudinary; // Cloudinary object for image upload

    public FacilityController(FacilityRepository facilityRepository, Cloudinary cloudinary) {
        this.facilityRepository = facilityRepository;
        this.cloudinary = cloudinary;
    }

    @GetMapping
    public List<Facility> getAllFacilities() {
        return facilityRepository.findAll(); // Return all facility records from database
    }

    // Create a new facility record in the database
    @PostMapping
    public ResponseEntity<Facility> createFacility(@Valid @RequestBody Facility facility) {
        Facility saved = facilityRepository.save(facility);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/upload-photo") // UPLOAD FACILITY PHOTO
    public ResponseEntity<Map<String, String>> uploadFacilityPhoto(@RequestParam("photo") MultipartFile photo) {
        if (photo == null || photo.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Photo is required");
        }
        String contentType = photo.getContentType() == null ? "" : photo.getContentType();
        if (!contentType.toLowerCase().startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only image files are allowed");
        }

        try {
            Map<String, Object> uploadResult = cloudinary.uploader().upload(photo.getBytes(), Map.of());
            Object uploadedUrl = uploadResult.get("secure_url");
            if (uploadedUrl == null) {
                uploadedUrl = uploadResult.get("url");
            }
            if (uploadedUrl == null) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cloudinary upload did not return a URL");
            }

            Map<String, String> response = new LinkedHashMap<>();
            response.put("pictureUrl", uploadedUrl.toString());
            return ResponseEntity.ok(response);
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to upload photo");
        }
    }

    @PutMapping("/{id}") // UPDATE FACILITY
    public ResponseEntity<Facility> updateFacility(@PathVariable Long id, @Valid @RequestBody Facility facility) {
        if (!facilityRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Facility not found");
        }
        facility.setId(id);
        Facility saved = facilityRepository.save(facility);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}") // DELETE FACILITY
    public ResponseEntity<Void> deleteFacility(@PathVariable Long id) {
        if (!facilityRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Facility not found");
        }
        facilityRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
