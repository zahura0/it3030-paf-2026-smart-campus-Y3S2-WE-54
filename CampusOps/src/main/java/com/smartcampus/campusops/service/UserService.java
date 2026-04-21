package com.smartcampus.campusops.service;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserService {
        public enum LoginStatus {
            SUCCESS,
            INVALID_CREDENTIALS,
            PENDING_APPROVAL,
            ACCOUNT_INACTIVE
        }

        public record LoginResult(User user, LoginStatus status) {}

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private Cloudinary cloudinary;

    public User registerUser(User user, MultipartFile idCardImage) throws IOException {
        String email = user.getStudentEmail() == null ? "" : user.getStudentEmail().trim().toLowerCase();
        String studentId = user.getStudentId() == null ? "" : user.getStudentId().trim().toUpperCase();

        if (email.isBlank()) {
            throw new IllegalArgumentException("Student email is required.");
        }

        if (studentId.isBlank()) {
            throw new IllegalArgumentException("Student ID is required.");
        }

        if (idCardImage == null || idCardImage.isEmpty()) {
            throw new IllegalArgumentException("Student ID image is required.");
        }

        if (userRepository.existsByStudentEmail(email)) {
            throw new IllegalArgumentException("This email is already registered. Please sign in or use another email.");
        }

        if (userRepository.existsByStudentId(studentId)) {
            throw new IllegalArgumentException("This student ID is already registered.");
        }

        user.setStudentEmail(email);
        user.setStudentId(studentId);

        // Upload image to Cloudinary
        Map<String, Object> uploadResult = cloudinary.uploader().upload(idCardImage.getBytes(), Map.of());
        String imageUrl = uploadResult.get("secure_url").toString();
        user.setIdCardUrl(imageUrl);
        if (user.getRole() == null || user.getRole().isBlank()) {
            user.setRole("STUDENT");
        }
        user.setApplicationStatus("PENDING");
        user.setAccountStatus("PENDING");
        try {
            return userRepository.save(user);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalArgumentException("An account with this email or student ID already exists.");
        }
    }

    public User login(String email, String password) {
        LoginResult loginResult = authenticate(email, password);
        return loginResult.status() == LoginStatus.SUCCESS ? loginResult.user() : null;
    }

    public LoginResult authenticate(String email, String password) {
        User user = userRepository.findByStudentEmail(email);
        if (user == null || !user.getPassword().equals(password)) {
            return new LoginResult(null, LoginStatus.INVALID_CREDENTIALS);
        }

        ensureDefaultsForExistingUser(user);

        if (!"APPROVED".equalsIgnoreCase(user.getApplicationStatus())) {
            return new LoginResult(null, LoginStatus.PENDING_APPROVAL);
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getAccountStatus())) {
            return new LoginResult(null, LoginStatus.ACCOUNT_INACTIVE);
        }

        return new LoginResult(user, LoginStatus.SUCCESS);
    }

    public List<User> getPendingApplications() {
        return userRepository.findByApplicationStatus("PENDING");
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    private void ensureDefaultsForExistingUser(User user) {
        boolean changed = false;

        if (user.getRole() == null || user.getRole().isBlank()) {
            String email = user.getStudentEmail() == null ? "" : user.getStudentEmail().toLowerCase();
            if ("admin@campus.edu".equals(email)) {
                user.setRole("ADMIN");
            } else if (email.contains("tech") || email.contains("technician")) {
                user.setRole("TECHNICIAN");
            } else {
                user.setRole("STUDENT");
            }
            changed = true;
        }

        if (user.getApplicationStatus() == null || user.getApplicationStatus().isBlank()) {
            user.setApplicationStatus("APPROVED");
            changed = true;
        }

        if (user.getAccountStatus() == null || user.getAccountStatus().isBlank()) {
            user.setAccountStatus("ACTIVE");
            changed = true;
        }

        if (changed) {
            userRepository.save(user);
        }
    }
}

