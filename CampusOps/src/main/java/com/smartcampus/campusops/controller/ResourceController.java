package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.ResourceRepository;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "*")
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ResourceController(ResourceRepository resourceRepository, UserRepository userRepository) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Resource>> getResources() {
        return ResponseEntity.ok(resourceRepository.findAllByOrderByCategoryAscNameAsc());
    }

    @PostMapping
    public ResponseEntity<?> addResource(Authentication authentication, @RequestBody CreateResourceRequest request) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can add resources");
        }

        String resourceCode = normalize(request.resourceCode());
        if (resourceCode.isBlank()) {
            return ResponseEntity.badRequest().body("resourceCode is required");
        }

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

        if (!List.of("AVAILABLE", "BOOKED", "MAINTENANCE").contains(status)) {
            return ResponseEntity.badRequest().body("status must be AVAILABLE, BOOKED or MAINTENANCE");
        }

        Resource resource = new Resource();
        resource.setResourceCode(resourceCode);
        resource.setName(name);
        resource.setCategory(category);
        resource.setBuilding(building);
        resource.setFloor(floor);
        resource.setCapacity(request.capacity());
        resource.setStatus(status);

        return ResponseEntity.status(HttpStatus.CREATED).body(resourceRepository.save(resource));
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
