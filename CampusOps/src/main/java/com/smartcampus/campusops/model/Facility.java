package com.smartcampus.campusops.model;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "facilities")
public class Facility {

    public enum FacilityStatus {
        OPERATIONAL,
        PARTIAL_MAINTENANCE,
        UNDER_MAINTENANCE
    }

    public enum Amenity {
        WI_FI,
        CCTV,
        AIR_CONDITIONING,
        ELEVATOR
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Building is required")
    @Size(min = 2, max = 100, message = "Building must be between 2 and 100 characters")
    @Column(nullable = false, length = 100)
    private String building;

    @NotNull(message = "Floor is required")
    @Min(value = 1, message = "Floor must be at least 1")
    @Max(value = 50, message = "Floor must be at most 50")
    @Column(nullable = false)
    private Integer floor;

    @NotBlank(message = "Type is required")
    @Size(min = 2, max = 50, message = "Type must be between 2 and 50 characters")
    @Column(nullable = false, length = 50)
    private String type;

    @NotBlank(message = "Location is required")
    @Size(min = 2, max = 150, message = "Location must be between 2 and 150 characters")
    @Column(nullable = false, length = 150)
    private String location;

    @NotNull(message = "Floors is required")
    @Min(value = 1, message = "Floors must be at least 1")
    @Max(value = 100, message = "Floors must be at most 100")
    @Column(nullable = false)
    private Integer floors;

    @NotNull(message = "Total resources is required")
    @Min(value = 0, message = "Total resources cannot be negative")
    @Max(value = 10000, message = "Total resources is too large")
    @Column(nullable = false)
    private Integer totalResources;

    @NotNull(message = "Status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private FacilityStatus status;

    @NotNull(message = "Operational is required")
    @Column(nullable = false)
    private Boolean operational;

    @ElementCollection(targetClass = Amenity.class)
    @CollectionTable(name = "facility_amenities", joinColumns = @JoinColumn(name = "facility_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "amenity", nullable = false, length = 30)
    private Set<Amenity> amenities = new LinkedHashSet<>();

    @NotBlank(message = "Resources in this facility is required")
    @Size(min = 2, max = 1500, message = "Resources in this facility must be between 2 and 1500 characters")
    @Column(nullable = false, length = 1500)
    private String resourcesInFacility;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBuilding() {
        return building;
    }

    public void setBuilding(String building) {
        this.building = building;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Integer getFloors() {
        return floors;
    }

    public void setFloors(Integer floors) {
        this.floors = floors;
    }

    public Integer getTotalResources() {
        return totalResources;
    }

    public void setTotalResources(Integer totalResources) {
        this.totalResources = totalResources;
    }

    public FacilityStatus getStatus() {
        return status;
    }

    public void setStatus(FacilityStatus status) {
        this.status = status;
    }

    public Boolean getOperational() {
        return operational;
    }

    public void setOperational(Boolean operational) {
        this.operational = operational;
    }

    public Set<Amenity> getAmenities() {
        return amenities;
    }

    public void setAmenities(Set<Amenity> amenities) {
        this.amenities = amenities;
    }

    public String getResourcesInFacility() {
        return resourcesInFacility;
    }

    public void setResourcesInFacility(String resourcesInFacility) {
        this.resourcesInFacility = resourcesInFacility;
    }
}
