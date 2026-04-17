package com.smartcampus.campusops.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartcampus.campusops.model.Test;

public interface TestRepository extends JpaRepository<Test, Long> {
}