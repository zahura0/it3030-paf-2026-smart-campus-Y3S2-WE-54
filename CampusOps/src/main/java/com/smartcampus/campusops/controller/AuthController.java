package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.security.JwtUtil;
import com.smartcampus.campusops.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(
            @RequestPart("user") com.smartcampus.campusops.model.User user,
            @RequestPart("idCardImage") MultipartFile idCardImage
    ) {
        logger.info("Received signup request: {}", user);
        try {
            com.smartcampus.campusops.model.User saved = userService.registerUser(user, idCardImage);
            logger.info("User saved: {}", saved);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException e) {
            logger.warn("Signup validation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Signup error", e);
            return ResponseEntity.badRequest().body("Signup failed. Please try again.");
        }
    }
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        var loginResult = userService.authenticate(loginRequest.getEmail(), loginRequest.getPassword());
        var user = loginResult.user();

        if (loginResult.status() == UserService.LoginStatus.SUCCESS && user != null) {
            String token = jwtUtil.generateToken(user.getStudentEmail());
            return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.ofEntries(
                    Map.entry("id", user.getId()),
                    Map.entry("fullName", user.getFullName()),
                    Map.entry("studentEmail", user.getStudentEmail()),
                    Map.entry("studentId", user.getStudentId() != null ? user.getStudentId() : ""),
                    Map.entry("faculty", user.getFaculty() != null ? user.getFaculty() : ""),
                    Map.entry("programme", user.getProgramme() != null ? user.getProgramme() : ""),
                    Map.entry("contactNumber", user.getContactNumber() != null ? user.getContactNumber() : ""),
                    Map.entry("idCardUrl", user.getIdCardUrl() != null ? user.getIdCardUrl() : ""),
                    Map.entry("role", user.getRole() != null ? user.getRole() : "STUDENT"),
                    Map.entry("applicationStatus", user.getApplicationStatus() != null ? user.getApplicationStatus() : "PENDING"),
                    Map.entry("accountStatus", user.getAccountStatus() != null ? user.getAccountStatus() : "PENDING")
                )
            ));
        }

        if (loginResult.status() == UserService.LoginStatus.PENDING_APPROVAL) {
            return ResponseEntity.status(403).body("Your account is pending admin approval.");
        }

        if (loginResult.status() == UserService.LoginStatus.ACCOUNT_INACTIVE) {
            return ResponseEntity.status(403).body("Your account is not active. Please contact admin.");
        }

        return ResponseEntity.status(401).body("Invalid credentials");
    }

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}
