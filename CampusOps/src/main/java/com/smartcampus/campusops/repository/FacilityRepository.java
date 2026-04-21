package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Facility;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FacilityRepository extends JpaRepository<Facility, Long> {
}
