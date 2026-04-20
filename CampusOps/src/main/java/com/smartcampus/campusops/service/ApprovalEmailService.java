package com.smartcampus.campusops.service;

import com.smartcampus.campusops.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class ApprovalEmailService {
    private static final Logger logger = LoggerFactory.getLogger(ApprovalEmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public ApprovalEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public EmailResult sendApplicationStatusEmail(User user, String status, String reason) {
        if (user == null || user.getStudentEmail() == null || user.getStudentEmail().isBlank()) {
            return new EmailResult(false, "Student email address is missing.");
        }

        if (fromAddress == null || fromAddress.isBlank()) {
            logger.warn("Email not sent for user {} because spring.mail.username is not configured.", user.getStudentEmail());
            return new EmailResult(false, "Email server is not configured. Set spring.mail properties to enable notifications.");
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(user.getStudentEmail());
            message.setSubject(buildSubject(status));
            message.setText(buildBody(user, status, reason));
            mailSender.send(message);
            return new EmailResult(true, "Email notification sent.");
        } catch (Exception ex) {
            logger.error("Failed to send application status email to {}", user.getStudentEmail(), ex);
            return new EmailResult(false, "Failed to send email notification: " + ex.getMessage());
        }
    }

    private String buildSubject(String status) {
        if ("APPROVED".equalsIgnoreCase(status)) {
            return "CampusOps Application Approved";
        }
        if ("REJECTED".equalsIgnoreCase(status)) {
            return "CampusOps Application Update";
        }
        return "CampusOps Application Status Updated";
    }

    private String buildBody(User user, String status, String reason) {
        StringBuilder body = new StringBuilder();
        body.append("Hello ").append(user.getFullName() == null ? "Student" : user.getFullName()).append(",\n\n");

        if ("APPROVED".equalsIgnoreCase(status)) {
            body.append("Your CampusOps account application has been approved. You can now log in and reserve campus resources.\n\n");
        } else if ("REJECTED".equalsIgnoreCase(status)) {
            body.append("Your CampusOps account application was not approved at this time.\n\n");
            if (reason != null && !reason.isBlank()) {
                body.append("Reason: ").append(reason.trim()).append("\n\n");
            }
            body.append("You can update your details and submit a new application.\n\n");
        } else {
            body.append("Your CampusOps application status has been updated to ")
                    .append(status)
                    .append(".\n\n");
        }

        body.append("Regards,\nCampusOps Admin Team");
        return body.toString();
    }

    public record EmailResult(boolean sent, String message) {}
}
