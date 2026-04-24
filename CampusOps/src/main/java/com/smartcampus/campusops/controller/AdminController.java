package com.smartcampus.campusops.controller;

import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.UserRepository;
import com.smartcampus.campusops.service.ApprovalEmailService;
import com.smartcampus.campusops.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final ApprovalEmailService approvalEmailService;

    public AdminController(
            UserService userService,
            UserRepository userRepository,
            ApprovalEmailService approvalEmailService
    ) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.approvalEmailService = approvalEmailService;
    }

    @GetMapping("/applications")
    public ResponseEntity<?> getApplications(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can access applications");
        }
        return ResponseEntity.ok(userService.getPendingApplications());
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<?> updateApplicationStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody ApplicationStatusRequest request
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can update application status");
        }

        var existingOpt = userService.getUserById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        User existing = existingOpt.get();
        String status = normalizeStatus(request.status());

        if (!"APPROVED".equals(status) && !"REJECTED".equals(status) && !"PENDING".equals(status)) {
            return ResponseEntity.badRequest().body("Invalid status. Use APPROVED, REJECTED or PENDING");
        }

        existing.setApplicationStatus(status);
        if ("APPROVED".equals(status)) {
            existing.setAccountStatus("ACTIVE");
        } else if ("REJECTED".equals(status)) {
            existing.setAccountStatus("SUSPENDED");
        } else {
            existing.setAccountStatus("PENDING");
        }

        User savedUser = userService.save(existing);

        boolean shouldSendEmail = "APPROVED".equals(status) || "REJECTED".equals(status);
        ApprovalEmailService.EmailResult emailResult = shouldSendEmail
                ? approvalEmailService.sendApplicationStatusEmail(savedUser, status, request.reason())
                : new ApprovalEmailService.EmailResult(false, "No email sent for this status.");

        return ResponseEntity.ok(Map.of(
                "user", savedUser,
                "emailSent", emailResult.sent(),
                "emailMessage", emailResult.message() == null ? "" : emailResult.message()
        ));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can access users");
        }
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<?> updateUserRole(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody RoleUpdateRequest request
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can update roles");
        }

        var existingOpt = userService.getUserById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        String role = normalizeRole(request.role());
        if (!List.of("ADMIN", "TECHNICIAN", "STUDENT").contains(role)) {
            return ResponseEntity.badRequest().body("Invalid role. Use ADMIN, TECHNICIAN or STUDENT");
        }

        User existing = existingOpt.get();
        existing.setRole(role);
        return ResponseEntity.ok(userService.save(existing));
    }

    @PatchMapping("/users/{id}/account-status")
    public ResponseEntity<?> updateAccountStatus(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody AccountStatusRequest request
    ) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can update account status");
        }

        var existingOpt = userService.getUserById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        String accountStatus = normalizeStatus(request.status());
        if (!List.of("ACTIVE", "SUSPENDED", "PENDING").contains(accountStatus)) {
            return ResponseEntity.badRequest().body("Invalid account status. Use ACTIVE, SUSPENDED or PENDING");
        }

        User existing = existingOpt.get();
        existing.setAccountStatus(accountStatus);

        if ("ACTIVE".equals(accountStatus) && "PENDING".equalsIgnoreCase(existing.getApplicationStatus())) {
            existing.setApplicationStatus("APPROVED");
        }

        if ("SUSPENDED".equals(accountStatus) && "PENDING".equalsIgnoreCase(existing.getApplicationStatus())) {
            existing.setApplicationStatus("REJECTED");
        }

        return ResponseEntity.ok(userService.save(existing));
    }

    @GetMapping("/roles/summary")
    public ResponseEntity<?> roleSummary(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can access role summary");
        }

        Map<String, Long> summary = Map.of(
                "ADMIN", userRepository.findByRole("ADMIN").stream().count(),
                "TECHNICIAN", userRepository.findByRole("TECHNICIAN").stream().count(),
                "STUDENT", userRepository.findByRole("STUDENT").stream().count()
        );

        return ResponseEntity.ok(summary);
    }

    private boolean isAdmin(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return false;
        }
        User user = userRepository.findByStudentEmail(authentication.getName());
        return user != null && "ADMIN".equalsIgnoreCase(user.getRole());
    }

    private String normalizeRole(String role) {
        if (role == null) {
            return "";
        }
        return role.trim().toUpperCase();
    }

    private String normalizeStatus(String status) {
        if (status == null) {
            return "";
        }
        return status.trim().toUpperCase();
    }

    public record RoleUpdateRequest(String role) {}
    public record ApplicationStatusRequest(String status, String reason) {}
    public record AccountStatusRequest(String status) {}
}
