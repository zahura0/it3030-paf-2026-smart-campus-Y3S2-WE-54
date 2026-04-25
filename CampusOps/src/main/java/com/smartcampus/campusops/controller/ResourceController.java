package com.smartcampus.campusops.controller;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.model.User;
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
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    public ResourceController(
            ResourceRepository resourceRepository,
            UserRepository userRepository,
            Cloudinary cloudinary
    ) {
        this.resourceRepository = resourceRepository;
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

        String name = normalize(request.name());
        String category = normalize(request.category());
        String building = normalize(request.building());
        String floor = normalize(request.floor());
        String status = normalize(request.status()).toUpperCase();

        if (name.isBlank() || category.isBlank() || building.isBlank() || floor.isBlank()) {
            return ResponseEntity.badRequest().body("name, category, building and floor are required");
        }

        if (!ALLOWED_CATEGORIES.contains(category)) {
            return ResponseEntity.badRequest().body("Invalid category");
        }

        if (!List.of("AVAILABLE", "BOOKED", "MAINTENANCE").contains(status)) {
            return ResponseEntity.badRequest().body("status must be AVAILABLE, BOOKED or MAINTENANCE");
        }

        String imageUrl = "";
        if (resourceImage != null && !resourceImage.isEmpty()) {
            try {
                Map uploadResult = cloudinary.uploader().upload(resourceImage.getBytes(), Map.of());
                Object secureUrl = uploadResult.get("secure_url");
                imageUrl = secureUrl == null ? "" : secureUrl.toString();
            } catch (IOException ex) {
                return ResponseEntity.badRequest().body("Failed to upload resource image");
            }
        }

        Resource resource = new Resource();
        resource.setResourceCode(resourceCode);
        resource.setName(name);
        resource.setCategory(category);
        resource.setBuilding(building);
        resource.setFloor(floor);
        resource.setCapacity(request.capacity());
        resource.setStatus(status);
        resource.setImageUrl(imageUrl);

        return ResponseEntity.status(HttpStatus.CREATED).body(resourceRepository.save(resource));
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
}
