package com.smartcampus.campusops.controller;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.BookingRepository;
import com.smartcampus.campusops.repository.IncidentReportRepository;
import com.smartcampus.campusops.repository.ResourceRepository;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "*")
public class ResourceController {

    private static final Set<String> ALLOWED_CATEGORIES = Set.of(
            "AV & Multimedia Equipment",
            "Computer Labs",
            "Furniture & Supplies",
            "Lab Equipment",
            "Lecture Halls & Rooms",
            "Sports & Recreation"
    );

    private final ResourceRepository resourceRepository;
    private final BookingRepository bookingRepository;
    private final IncidentReportRepository incidentReportRepository;
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    public ResourceController(
            ResourceRepository resourceRepository,
            BookingRepository bookingRepository,
            IncidentReportRepository incidentReportRepository,
            UserRepository userRepository,
            Cloudinary cloudinary
    ) {
        this.resourceRepository = resourceRepository;
        this.bookingRepository = bookingRepository;
        this.incidentReportRepository = incidentReportRepository;
        this.userRepository = userRepository;
        this.cloudinary = cloudinary;
    }

    @GetMapping
    public ResponseEntity<List<Resource>> getResources() {
        return ResponseEntity.ok(resourceRepository.findAllByOrderByCategoryAscNameAsc());
    }

    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<?> addResource(
            Authentication authentication,
            @RequestPart("resource") CreateResourceRequest request,
            @RequestPart(value = "resourceImage", required = false) MultipartFile resourceImage
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can add resources");
        }

        String resourceCode = normalize(request.resourceCode());
        if (resourceCode.isBlank()) {
            resourceCode = generateResourceCode(request.category());
        }

        resourceCode = resourceCode.toUpperCase();

        if (resourceRepository.findByResourceCode(resourceCode).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Resource code already exists");
        }

        ResourceDraft draft = validateRequest(request);
        if (draft.errorMessage() != null) {
            return ResponseEntity.badRequest().body(draft.errorMessage());
        }

        String imageUrl = "";
        if (resourceImage != null && !resourceImage.isEmpty()) {
            try {
                imageUrl = uploadResourceImage(resourceImage);
            } catch (IOException ex) {
                return ResponseEntity.badRequest().body("Failed to upload resource image");
            }
        }

        Resource resource = new Resource();
        resource.setResourceCode(resourceCode);
        applyDraft(resource, draft);
        resource.setImageUrl(imageUrl);

        return ResponseEntity.status(HttpStatus.CREATED).body(resourceRepository.save(resource));
    }

    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public ResponseEntity<?> updateResource(
            Authentication authentication,
            @PathVariable Long id,
            @RequestPart("resource") CreateResourceRequest request,
            @RequestPart(value = "resourceImage", required = false) MultipartFile resourceImage
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can update resources");
        }

        Resource resource = resourceRepository.findById(id).orElse(null);
        if (resource == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Resource not found");
        }

        ResourceDraft draft = validateRequest(request);
        if (draft.errorMessage() != null) {
            return ResponseEntity.badRequest().body(draft.errorMessage());
        }

        String requestedCode = normalize(request.resourceCode()).toUpperCase();
        String resourceCode = requestedCode.isBlank() ? resource.getResourceCode() : requestedCode;
        if (!resourceCode.equalsIgnoreCase(resource.getResourceCode())
                && resourceRepository.findByResourceCode(resourceCode).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Resource code already exists");
        }

        resource.setResourceCode(resourceCode);
        applyDraft(resource, draft);

        if (resourceImage != null && !resourceImage.isEmpty()) {
            try {
                resource.setImageUrl(uploadResourceImage(resourceImage));
            } catch (IOException ex) {
                return ResponseEntity.badRequest().body("Failed to upload resource image");
            }
        }

        return ResponseEntity.ok(resourceRepository.save(resource));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResource(Authentication authentication, @PathVariable Long id) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can delete resources");
        }

        if (!resourceRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Resource not found");
        }

        if (bookingRepository.existsByResourceId(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("This resource cannot be deleted because it is linked to bookings");
        }

        if (incidentReportRepository.existsByResourceId(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("This resource cannot be deleted because it is linked to incident reports");
        }

        resourceRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyDraft(Resource resource, ResourceDraft draft) {
        resource.setName(draft.name());
        resource.setCategory(draft.category());
        resource.setBuilding(draft.building());
        resource.setFloor(draft.floor());
        resource.setCapacity(draft.capacity());
        resource.setStatus(draft.status());
    }

    private ResourceDraft validateRequest(CreateResourceRequest request) {
        String name = normalize(request.name());
        String category = normalize(request.category());
        String building = normalize(request.building());
        String floor = normalize(request.floor());
        String status = normalize(request.status()).toUpperCase();

        if (name.isBlank() || category.isBlank() || building.isBlank() || floor.isBlank()) {
            return new ResourceDraft(null, null, null, null, null, null, "name, category, building and floor are required");
        }

        if (!ALLOWED_CATEGORIES.contains(category)) {
            return new ResourceDraft(null, null, null, null, null, null, "Invalid category");
        }

        if (!List.of("AVAILABLE", "BOOKED", "MAINTENANCE").contains(status)) {
            return new ResourceDraft(null, null, null, null, null, null, "status must be AVAILABLE, BOOKED or MAINTENANCE");
        }

        return new ResourceDraft(name, category, building, floor, request.capacity(), status, null);
    }

    private String uploadResourceImage(MultipartFile resourceImage) throws IOException {
        Map uploadResult = cloudinary.uploader().upload(resourceImage.getBytes(), Map.of());
        Object secureUrl = uploadResult.get("secure_url");
        return secureUrl == null ? "" : secureUrl.toString();
    }

    private String generateResourceCode(String category) {
        String prefix = categoryPrefix(category);
        long count = resourceRepository.count() + 1;
        String candidate = prefix + "-" + String.format("%03d", count);
        while (resourceRepository.findByResourceCode(candidate).isPresent()) {
            count++;
            candidate = prefix + "-" + String.format("%03d", count);
        }
        return candidate;
    }

    private String categoryPrefix(String category) {
        String normalized = normalize(category);
        if ("Lecture Halls & Rooms".equals(normalized)) return "LH";
        if ("Computer Labs".equals(normalized)) return "CL";
        if ("AV & Multimedia Equipment".equals(normalized)) return "AV";
        if ("Lab Equipment".equals(normalized)) return "LE";
        if ("Furniture & Supplies".equals(normalized)) return "FS";
        if ("Sports & Recreation".equals(normalized)) return "SR";
        return "RS";
    }

    private boolean isAdmin(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return false;
        }
        User user = userRepository.findByStudentEmail(authentication.getName());
        return user != null && "ADMIN".equalsIgnoreCase(user.getRole());
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }
        return value.trim();
    }

    public record CreateResourceRequest(
            String resourceCode,
            String name,
            String category,
            String building,
            String floor,
            Integer capacity,
            String status
    ) {}

        private record ResourceDraft(
            String name,
            String category,
            String building,
            String floor,
            Integer capacity,
            String status,
            String errorMessage
        ) {}
}
