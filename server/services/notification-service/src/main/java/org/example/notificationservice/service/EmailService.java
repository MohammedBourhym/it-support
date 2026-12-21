package org.example.notificationservice.service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.thymeleaf.context.Context;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;

import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class EmailService {
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${spring.mail.username:noreply@ticketing.com}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    public void sendEmail(String to, String subject, String templateName, Map<String, Object> variables) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);

            Context context = new Context();
            variables.forEach(context::setVariable);

            String htmlContent = templateEngine.process(templateName, context);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);

        } catch (Exception e) {
            log.error("Failed to send email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }

    public void sendUserCredentials(String to, String username, String password) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("username", username);
        variables.put("password", password);
        variables.put("loginUrl", "http://localhost:3000/login");
        sendEmail(to, "Your Account Credentials", "user-credentials", variables);
    }

    public void sendPasswordUpdateEmail(String email, String username, String newPassword) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("username", username);
        variables.put("newPassword", newPassword);
        variables.put("updateDate", java.time.LocalDate.now().toString());
        sendEmail(email, "Password Updated Successfully", "password-updated", variables);
    }

    public void sendUserCreatedEmail(String email, String username) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("username", username);
        variables.put("loginUrl", "http://localhost:3000/login");
        sendEmail(email, "Welcome to IT Access", "welcome", variables);
    }

    public void sendUserDeletedEmail(String email, String username) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("username", username);
        sendEmail(email, "Account Deleted", "user-deleted", variables);
    }

    public void sendTicketResolvedEmail(String email, String ticketId, String ticketTitle, String resolution) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("ticketId", ticketId);
        variables.put("ticketTitle", ticketTitle);
        variables.put("resolution", resolution);
        variables.put("resolvedBy", "Support Team");
        variables.put("ticketUrl", "http://localhost:3000/tickets/" + ticketId);

        sendEmail(email, "Ticket Resolved - #" + ticketId, "ticket-resolved", variables);
    }

    public void sendTicketCreatedEmail(String email, String ticketId, String ticketTitle, String priority) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("ticketId", ticketId);
        variables.put("ticketTitle", ticketTitle);
        variables.put("priority", priority);
        variables.put("ticketUrl", "http://localhost:3000/tickets/" + ticketId);

        sendEmail(email, "New Ticket Created - #" + ticketId, "ticket-created", variables);
    }

    public void sendTicketClosedEmail(String email, String ticketId, String ticketTitle, String closedBy) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("ticketId", ticketId);
        variables.put("ticketTitle", ticketTitle);
        variables.put("closedBy", closedBy);
        variables.put("closedDate", java.time.LocalDate.now().toString());
        variables.put("ticketUrl", "http://localhost:3000/tickets/" + ticketId);

        sendEmail(email, "Ticket Closed - #" + ticketId, "ticket-closed", variables);
    }

}
