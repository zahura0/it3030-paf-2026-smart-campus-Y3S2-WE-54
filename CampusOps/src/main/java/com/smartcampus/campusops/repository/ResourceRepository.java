package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.Resource;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResourceRepository extends JpaRepository<Resource, Long> {
    boolean existsByResourceId(String resourceId);
}
