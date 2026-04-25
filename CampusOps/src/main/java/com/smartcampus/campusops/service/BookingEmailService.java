package com.smartcampus.campusops.service;

import com.smartcampus.campusops.model.Booking;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class BookingEmailService {
    private static final Logger logger = LoggerFactory.getLogger(BookingEmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public BookingEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public EmailResult sendBookingApprovedEmail(Booking booking) {
        if (booking == null || booking.getStudentEmail() == null || booking.getStudentEmail().isBlank()) {
            return new EmailResult(false, "Student email address is missing.");
        }

        if (fromAddress == null || fromAddress.isBlank()) {
            logger.warn("Booking approval email not sent for {} because spring.mail.username is not configured.", booking.getStudentEmail());
            return new EmailResult(false, "Email server is not configured. Set spring.mail properties to enable notifications.");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(booking.getStudentEmail());
            helper.setSubject("CampusOps Booking Approved");
            helper.setText(buildPlainTextBody(booking), buildHtmlBody(booking));
            mailSender.send(message);
            return new EmailResult(true, "Email was accepted by the mail server.");
        } catch (Exception ex) {
            logger.error("Failed to send booking approval email to {}", booking.getStudentEmail(), ex);
            return new EmailResult(false, "Failed to send booking email notification: " + ex.getMessage());
        }
    }

    private String buildPlainTextBody(Booking booking) {
        String studentName = booking.getStudentName() == null || booking.getStudentName().isBlank() ? "Student" : booking.getStudentName();

        return "Hello " + studentName + ",\n\n"
                + "Your requested resource booking has been approved.\n\n"
                + "Booking Code: " + safeText(booking.getBookingCode()) + "\n"
                + "Resource: " + safeText(booking.getResourceName()) + " (" + safeText(booking.getResourceCode()) + ")\n"
                + "Date: " + safeText(String.valueOf(booking.getDate())) + "\n"
                + "Time: " + safeText(String.valueOf(booking.getStartTime())) + " - " + safeText(String.valueOf(booking.getEndTime())) + "\n\n"
                + "Please use the resource within the approved schedule.\n\n"
                + "Regards,\nCampusOps Admin Team";
    }

    private String buildHtmlBody(Booking booking) {
        String studentName = booking.getStudentName() == null || booking.getStudentName().isBlank() ? "Student" : booking.getStudentName();

        return "<!DOCTYPE html>"
                + "<html><body style=\"margin:0;padding:0;background:#f3f6fb;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"background:#f3f6fb;padding:32px 16px;\">"
                + "<tr><td align=\"center\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"max-width:640px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 18px 50px rgba(15,23,42,0.08);\">"
                + "<tr><td style=\"padding:28px 32px;background:linear-gradient(135deg,#0f172a 0%,#15803d 100%);color:#ffffff;\">"
                + "<div style=\"font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;opacity:0.82;\">CampusOps</div>"
                + "<div style=\"margin-top:10px;font-size:28px;font-weight:800;line-height:1.2;\">Booking Approved</div>"
                + "<div style=\"margin-top:8px;font-size:15px;line-height:1.6;opacity:0.92;\">Your requested resource has been approved.</div>"
                + "</td></tr>"
                + "<tr><td style=\"padding:32px;\">"
                + "<div style=\"font-size:16px;font-weight:700;color:#0f172a;\">Hello " + escapeHtml(studentName) + ",</div>"
                + "<div style=\"margin-top:14px;font-size:15px;line-height:1.7;color:#334155;\">Your reservation request is approved. Please find the details below:</div>"
                + "<div style=\"margin-top:20px;padding:16px;border-radius:14px;background:#eff6ff;border:1px solid #bfdbfe;\">"
                + "<div style=\"font-size:14px;line-height:1.7;color:#1e3a8a;\">"
                + "<strong>Booking Code:</strong> " + escapeHtml(safeText(booking.getBookingCode())) + "<br/>"
                + "<strong>Resource:</strong> " + escapeHtml(safeText(booking.getResourceName())) + " (" + escapeHtml(safeText(booking.getResourceCode())) + ")<br/>"
                + "<strong>Date:</strong> " + escapeHtml(safeText(String.valueOf(booking.getDate()))) + "<br/>"
                + "<strong>Time:</strong> " + escapeHtml(safeText(String.valueOf(booking.getStartTime()))) + " - " + escapeHtml(safeText(String.valueOf(booking.getEndTime())))
                + "</div></div>"
                + "<div style=\"margin-top:24px;font-size:14px;line-height:1.7;color:#475569;\">Regards,<br/><strong>CampusOps Admin Team</strong></div>"
                + "</td></tr>"
                + "</table>"
                + "</td></tr></table>"
                + "</body></html>";
    }

    private String safeText(String value) {
        return value == null || value.isBlank() ? "-" : value;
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