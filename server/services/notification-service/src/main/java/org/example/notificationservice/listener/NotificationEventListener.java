package org.example.notificationservice.listener;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.example.notificationservice.dto.event.PasswordEvent;
import org.example.notificationservice.dto.event.TicketEvent;
import org.example.notificationservice.dto.event.UserEvent;
import org.example.notificationservice.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@Slf4j
public class NotificationEventListener {

    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private ObjectMapper objectMapper;

    @KafkaListener(topics = "user-created", groupId = "notification-service")
    public void handleUserCreated(Map<String, Object> eventData) {
        log.info("Received user created event: {}", eventData);
        try {
            UserEvent event = objectMapper.convertValue(eventData, UserEvent.class);
            notificationService.sendUserCreatedNotification(
                    event.getUserId(),
                    event.getEmail(),
                    event.getUsername(),
                    event.getPassword()
            );
        } catch (Exception e) {
            log.error("Error processing user created event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "user-deleted", groupId = "notification-service")
    public void handleUserDeleted(Map<String, Object> eventData) {
        log.info("Received user deleted event: {}", eventData);
        try {
            UserEvent event = objectMapper.convertValue(eventData, UserEvent.class);
            notificationService.sendUserDeletedNotification(
                    event.getUserId(),
                    event.getEmail(),
                    event.getUsername()
            );
        } catch (Exception e) {
            log.error("Error processing user deleted event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "password-updated", groupId = "notification-service")
    public void handlePasswordUpdated(Map<String, Object> eventData) {
        log.info("Received password updated event: {}", eventData);
        try {
            PasswordEvent event = objectMapper.convertValue(eventData, PasswordEvent.class);
            notificationService.sendPasswordUpdateNotification(
                    event.getUserId(),
                    event.getEmail(),
                    event.getUsername(),
                    event.getNewPassword()
            );
        } catch (Exception e) {
            log.error("Error processing password updated event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "ticket-created", groupId = "notification-service")
    public void handleTicketCreated(Map<String, Object> eventData) {
        log.info("Received ticket created event: {}", eventData);
        try {
            TicketEvent event = objectMapper.convertValue(eventData, TicketEvent.class);
            notificationService.sendTicketCreatedNotification(
                    event.getUserId(),
                    event.getUserEmail(),
                    event.getTicketId(),
                    event.getTicketTitle(),
                    event.getPriority()
            );
        } catch (Exception e) {
            log.error("Error processing ticket created event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "ticket-resolved", groupId = "notification-service")
    public void handleTicketResolved(Map<String, Object> eventData) {
        log.info("Received ticket resolved event: {}", eventData);
        try {
            TicketEvent event = objectMapper.convertValue(eventData, TicketEvent.class);
            notificationService.sendTicketResolvedNotification(
                    event.getUserId(),
                    event.getUserEmail(),
                    event.getTicketId(),
                    event.getTicketTitle(),
                    event.getResolution()
            );
        } catch (Exception e) {
            log.error("Error processing ticket resolved event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "ticket-closed", groupId = "notification-service")
    public void handleTicketClosed(Map<String, Object> eventData) {
        log.info("Received ticket closed event: {}", eventData);
        try {
            TicketEvent event = objectMapper.convertValue(eventData, TicketEvent.class);
            notificationService.sendTicketClosedNotification(
                    event.getUserId(),
                    event.getUserEmail(),
                    event.getTicketId(),
                    event.getTicketTitle(),
                    event.getClosedBy()
            );
        } catch (Exception e) {
            log.error("Error processing ticket closed event: {}", e.getMessage(), e);
        }
    }

    @KafkaListener(topics = "ticket-updated", groupId = "notification-service")
    public void handleTicketUpdated(Map<String, Object> eventData) {
        log.info("Received ticket updated event: {}", eventData);
        try {
            TicketEvent event = objectMapper.convertValue(eventData, TicketEvent.class);
            // For ticket updates, we can reuse ticket created notification or create a new one
            notificationService.sendTicketCreatedNotification(
                    event.getUserId(),
                    event.getUserEmail(),
                    event.getTicketId(),
                    event.getTicketTitle(),
                    event.getPriority()
            );
        } catch (Exception e) {
            log.error("Error processing ticket updated event: {}", e.getMessage(), e);
        }
    }

}
