package com.smartcampus.campusops.service;

import com.smartcampus.campusops.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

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
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(user.getStudentEmail());
            helper.setSubject(buildSubject(status));
            helper.setText(buildPlainTextBody(user, status, reason), buildHtmlBody(user, status, reason));
            mailSender.send(message);
            return new EmailResult(true, "Email was accepted by the mail server.");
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

    private String buildPlainTextBody(User user, String status, String reason) {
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

    private String buildHtmlBody(User user, String status, String reason) {
        String studentName = user.getFullName() == null || user.getFullName().isBlank() ? "Student" : user.getFullName();
        String normalizedStatus = status == null ? "" : status.trim().toUpperCase();
        String heading = "CampusOps Application Update";
        String accentColor = "#1d4ed8";
        String summary = "Your CampusOps application status has been updated.";
        String details = "";

        if ("APPROVED".equals(normalizedStatus)) {
            heading = "Application Approved";
            accentColor = "#15803d";
            summary = "Your CampusOps account application has been approved.";
            details = "You can now sign in and reserve campus resources.";
        } else if ("REJECTED".equals(normalizedStatus)) {
            heading = "Application Rejected";
            accentColor = "#dc2626";
            summary = "Your CampusOps account application was not approved at this time.";
            details = "You can review the reason below, update your details, and submit a new application.";
        }

        String safeReason = reason == null ? "" : escapeHtml(reason.trim());
        String reasonBlock = safeReason.isBlank()
                ? ""
                : "<div style=\"margin-top:20px;padding:16px;border-radius:14px;background:#fff7ed;border:1px solid #fdba74;\">"
                + "<div style=\"font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9a3412;margin-bottom:8px;\">Reason</div>"
                + "<div style=\"font-size:14px;line-height:1.6;color:#7c2d12;\">" + safeReason + "</div>"
                + "</div>";

        return "<!DOCTYPE html>"
                + "<html><body style=\"margin:0;padding:0;background:#f3f6fb;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"background:#f3f6fb;padding:32px 16px;\">"
                + "<tr><td align=\"center\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"max-width:640px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 18px 50px rgba(15,23,42,0.08);\">"
                + "<tr><td style=\"padding:28px 32px;background:linear-gradient(135deg,#0f172a 0%," + accentColor + " 100%);color:#ffffff;\">"
                + "<div style=\"font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.82;\">CampusOps</div>"
                + "<div style=\"margin-top:10px;font-size:28px;font-weight:800;line-height:1.2;\">" + heading + "</div>"
                + "<div style=\"margin-top:8px;font-size:15px;line-height:1.6;opacity:0.92;\">" + escapeHtml(summary) + "</div>"
                + "</td></tr>"
                + "<tr><td style=\"padding:32px;\">"
                + "<div style=\"font-size:16px;font-weight:700;color:#0f172a;\">Hello " + escapeHtml(studentName) + ",</div>"
                + "<div style=\"margin-top:14px;font-size:15px;line-height:1.7;color:#334155;\">" + escapeHtml(details.isBlank() ? summary : details) + "</div>"
                + reasonBlock
                + "<div style=\"margin-top:24px;padding:18px;border-radius:16px;background:#eff6ff;border:1px solid #bfdbfe;\">"
                + "<div style=\"font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1d4ed8;margin-bottom:8px;\">Next Step</div>"
                + "<div style=\"font-size:14px;line-height:1.6;color:#1e3a8a;\">"
                + ("APPROVED".equals(normalizedStatus)
                    ? "Use your approved account to sign in and start reserving campus resources."
                    : "If needed, correct your details and submit a fresh application for review.")
                + "</div></div>"
                + "<div style=\"margin-top:28px;font-size:14px;line-height:1.7;color:#475569;\">Regards,<br/><strong>CampusOps Admin Team</strong></div>"
                + "</td></tr>"
                + "</table>"
                + "</td></tr></table>"
                + "</body></html>";
    }

    private String escapeHtml(String value) {
        if (value == null) {
            return "";
        }
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;")
                .replace("\n", "<br/>");
    }

    public record EmailResult(boolean sent, String message) {}
}
