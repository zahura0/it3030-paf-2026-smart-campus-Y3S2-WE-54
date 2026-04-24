package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.repository.ResourceRepository;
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
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "*") //Allows frontend (React/Angular/etc.) to access backend.
public class ResourceController {

    private final ResourceRepository resourceRepository;

    public ResourceController(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    @GetMapping
    public List<Resource> getAllResources() { // GET All Resources
        return resourceRepository.findAll(); // Returns a list of all resources in the database.
    }

    @PostMapping // POST Create Resource
    public ResponseEntity<Resource> createResource(@Valid @RequestBody Resource resource) { 
        if (resourceRepository.existsByResourceId(resource.getResourceId())) { //Duplicate Check 
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Resource ID already exists");
        }
        Resource saved = resourceRepository.save(resource); // Save Data
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}") // PUT Update Resource
    public ResponseEntity<Resource> updateResource(@PathVariable Long id, @Valid @RequestBody Resource resource) {
        Resource existing = resourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));

        Optional<Resource> duplicate = resourceRepository.findByResourceId(resource.getResourceId());
        if (duplicate.isPresent() && !duplicate.get().getId().equals(existing.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Resource ID already exists");
        }

        resource.setId(id);
        Resource saved = resourceRepository.save(resource);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}") // DELETE Resource
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        if (!resourceRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found");
        }
        resourceRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
