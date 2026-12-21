package org.example.notificationservice.service;

import lombok.extern.slf4j.Slf4j;
import org.example.notificationservice.enums.NotificationStatus;
import org.example.notificationservice.enums.NotificationType;
import org.example.notificationservice.model.Notification;
import org.example.notificationservice.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class NotificationService {
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private EmailService emailService;

    @Async
    public void sendUserCreatedNotification(String userId, String email, String username, String password) {
        try {
            emailService.sendUserCredentials(email, username, password);

            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Account Created")
                    .message("Your account credentials have been sent to your email")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();

            notificationRepository.save(notification);
            log.info("User created notification sent successfully for user: {}", username);
            
        } catch (Exception e) {
            log.error("Failed to send user created notification for user: {}", username, e);

            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Account Created")
                    .message("Failed to send user created notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();
                    
            notificationRepository.save(failedNotification);
        }
    }

    @Async
    public void sendUserDeletedNotification(String userId, String email, String username) {
        try {
            emailService.sendUserDeletedEmail(email, username);

            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Account Deleted")
                    .message("Your account has been deleted")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();

            notificationRepository.save(notification);
            log.info("User deleted notification sent successfully for user: {}", username);

        } catch (Exception e) {
            log.error("Failed to send user deleted notification for user: {}", username, e);

            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Account Deleted")
                    .message("Failed to send user deleted notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();

            notificationRepository.save(failedNotification);
        }

    }

    @Async
    public void sendPasswordUpdateNotification(String userId, String email, String username,String newPassword) {

        try {
            emailService.sendPasswordUpdateEmail(email, username,newPassword);

            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Password Updated")
                    .message("Your password has been updated successfully")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();

            notificationRepository.save(notification);
            log.info("Password update notification sent successfully for user: {}", username);

        } catch (Exception e) {
            log.error("Failed to send password update notification for user: {}", username, e);

            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Password Update Failed")
                    .message("Failed to send password update notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();

            notificationRepository.save(failedNotification);
        }
    }

    @Async
    public void sendTicketCreatedNotification(String userId, String email, String ticketId, String ticketTitle, String priority) {
        try {
            emailService.sendTicketCreatedEmail(email, ticketId, ticketTitle, priority);
            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Created")
                    .message("Your ticket has been created successfully")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();
            notificationRepository.save(notification);
            log.info("Ticket created notification sent successfully for ticket ID: {}", ticketId);
        } catch (Exception e) {
            log.error("Failed to send ticket created notification for ticket ID: {}", ticketId, e);
            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Creation Failed")
                    .message("Failed to send ticket created notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();
            notificationRepository.save(failedNotification);
        }
    }


    @Async
    public void sendTicketResolvedNotification(String userId, String email, String ticketId, String ticketTitle, String resolution) {
        try {
            emailService.sendTicketResolvedEmail(email, ticketId, ticketTitle, resolution);
            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Resolved")
                    .message("Your ticket has been resolved")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();
            notificationRepository.save(notification);
            log.info("Ticket resolved notification sent successfully for ticket ID: {}", ticketId);
        } catch (Exception e) {
            log.error("Failed to send ticket resolved notification for ticket ID: {}", ticketId, e);
            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Resolved")
                    .message("Failed to send ticket resolved notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();
            notificationRepository.save(failedNotification);
        }
    }


    @Async
    public void sendTicketClosedNotification(String userId, String email, String ticketId, String ticketTitle, String closedBy) {
        try {
            emailService.sendTicketClosedEmail(email, ticketId, ticketTitle, closedBy);
            Notification notification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Closed")
                    .message("Your ticket has been closed")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.SENT)
                    .email(email)
                    .build();
            notificationRepository.save(notification);
            log.info("Ticket closed notification sent successfully for ticket ID: {}", ticketId);
        } catch (Exception e) {
            log.error("Failed to send ticket closed notification for ticket ID: {}", ticketId, e);
            Notification failedNotification = Notification.builder()
                    .userId(userId)
                    .title("Ticket Closed")
                    .message("Failed to send ticket closed notification")
                    .type(NotificationType.EMAIL)
                    .status(NotificationStatus.FAILED)
                    .email(email)
                    .build();
            notificationRepository.save(failedNotification);
        }
    }

}