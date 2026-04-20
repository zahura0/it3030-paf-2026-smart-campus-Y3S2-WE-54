package com.smartcampus.campusops.repository;

import com.smartcampus.campusops.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByStudentEmail(String studentEmail);
    boolean existsByStudentId(String studentId);
    User findByStudentEmail(String studentEmail);
    List<User> findByApplicationStatus(String applicationStatus);
    List<User> findByRole(String role);
}
