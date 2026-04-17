package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByStudentEmail(String studentEmail);
    boolean existsByStudentId(String studentId);
    User findByStudentEmail(String studentEmail);
}
