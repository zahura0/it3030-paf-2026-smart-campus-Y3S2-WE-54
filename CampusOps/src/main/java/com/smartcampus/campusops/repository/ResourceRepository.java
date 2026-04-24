package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Resource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResourceRepository extends JpaRepository<Resource, Long> {
    Optional<Resource> findByResourceCode(String resourceCode);
    List<Resource> findAllByOrderByCategoryAscNameAsc();
}
