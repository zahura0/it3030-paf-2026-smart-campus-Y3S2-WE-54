package com.smartcampus.campusops.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "resources") // Maps this class to the "resources" table in the database
public class Resource {

    public enum ResourceType { // Enum for resource types
        ROOM,
        LAB,
        EQUIPMENT,
        LECTURE_HALL
    }

    public enum ResourceStatus { // Enum for resource statuses
        AVAILABLE,
        IN_USE,
        MAINTENANCE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Auto-generates the ID
    private Long id;

    @NotBlank(message = "Resource ID is required")
    @Pattern(regexp = "^\\d{4}$", message = "ID must be exactly 4 digits") // Validates that the ID is exactly 4 digits
    @Column(nullable = false, unique = true, length = 4)
    private String resourceId;

    @NotBlank(message = "Resource name is required")
    @Size(min = 2, max = 50, message = "Resource name must be between 2 and 50 characters")
    @Pattern(regexp = "^(?=(?:.*\\d){0,4}$)(?=.*[A-Za-z])[A-Za-z0-9 ]+$", message = "Resource can be like 'Lecture Hall B'; numbers are optional and limited to 4")
    @Column(nullable = false, length = 50)
    private String resource;

    @NotBlank(message = "Facility is required") // Validates that the facility is not blank
    @Size(min = 2, max = 100, message = "Facility must be between 2 and 100 characters")
    @Column(nullable = false, length = 100)
    private String facility;

    @NotBlank(message = "Floor is required") // Validates that the floor is not blank
    @Pattern(regexp = "^(?:[3-9]|1[0-4])$", message = "Floor must be between 3 and 14")
    @Column(nullable = false, length = 50)
    private String floor;

    @NotNull(message = "Type is required") // Validates that the type is not null
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ResourceType type;

    @NotBlank(message = "Faculty is required") // Validates that the faculty is not blank
    @Size(min = 2, max = 100, message = "Faculty must be between 2 and 100 characters")
    @Column(nullable = false, length = 100)
    private String faculty;

    @NotNull(message = "Capacity is required") // Validates that the capacity is not null
    @Min(value = 1, message = "Capacity must be at least 1")
    @Max(value = 200, message = "Capacity must be at most 200")
    @Column(nullable = false)
    private Integer capacity;

    @NotNull(message = "Status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ResourceStatus status;
 
    // Getters and Setters
    // Used to access private variables and modify them as needed
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getResourceId() {
        return resourceId;
    }

    public void setResourceId(String resourceId) {
        this.resourceId = resourceId;
    }

    public String getResource() {
        return resource;
    }

    public void setResource(String resource) {
        this.resource = resource;
    }

    public String getFacility() {
        return facility;
    }

    public void setFacility(String facility) {
        this.facility = facility;
    }

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }

    public ResourceType getType() {
        return type;
    }

    public void setType(ResourceType type) {
        this.type = type;
    }

    public String getFaculty() {
        return faculty;
    }

    public void setFaculty(String faculty) {
        this.faculty = faculty;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public ResourceStatus getStatus() {
        return status;
    }

    public void setStatus(ResourceStatus status) {
        this.status = status;
    }
}
