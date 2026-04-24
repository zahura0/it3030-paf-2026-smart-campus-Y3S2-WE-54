package com.smartcampus.campusops.config;

import com.smartcampus.campusops.model.Resource;
import com.smartcampus.campusops.repository.ResourceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ResourceDataInitializer implements CommandLineRunner {

    private final ResourceRepository resourceRepository;

    public ResourceDataInitializer(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    @Override
    public void run(String... args) {
        if (resourceRepository.count() > 0) {
            return;
        }

        List<ResourceSeed> seeds = List.of(
                new ResourceSeed("LH-001", "Lecture Theater 301", "Lecture Halls & Rooms", "Block A", "3rd Floor", 200, "AVAILABLE"),
                new ResourceSeed("LH-003", "Seminar Room 205", "Lecture Halls & Rooms", "Block B", "2nd Floor", 40, "BOOKED"),
                new ResourceSeed("CL-001", "Computer Lab 1", "Computer Labs", "Block B", "1st Floor", 40, "AVAILABLE"),
                new ResourceSeed("CL-002", "Computer Lab 2", "Computer Labs", "Block B", "2nd Floor", 40, "BOOKED"),
                new ResourceSeed("AV-001", "Epson Projector 4K", "AV & Multimedia Equipment", "Equipment Store", "-", null, "AVAILABLE"),
                new ResourceSeed("LE-003", "Arduino Starter Kit", "Lab Equipment", "IoT Lab", "2nd Floor", null, "AVAILABLE"),
                new ResourceSeed("FS-001", "Portable Whiteboard", "Furniture & Supplies", "Equipment Store", "-", null, "AVAILABLE"),
                new ResourceSeed("SR-001", "Indoor Badminton Court", "Sports & Recreation", "Sports Complex", "Ground Floor", 4, "AVAILABLE")
        );

        for (ResourceSeed seed : seeds) {
            Resource resource = new Resource();
            resource.setResourceCode(seed.resourceCode());
            resource.setName(seed.name());
            resource.setCategory(seed.category());
            resource.setBuilding(seed.building());
            resource.setFloor(seed.floor());
            resource.setCapacity(seed.capacity());
            resource.setStatus(seed.status());
            resourceRepository.save(resource);
        }
    }

    private record ResourceSeed(
            String resourceCode,
            String name,
            String category,
            String building,
            String floor,
            Integer capacity,
            String status
    ) {}
}
