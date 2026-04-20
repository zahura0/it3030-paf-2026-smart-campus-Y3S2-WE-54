package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Resource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ResourceRepository extends JpaRepository<Resource, Long> {
    boolean existsByResourceId(String resourceId);
    Optional<Resource> findByResourceId(String resourceId);
}
