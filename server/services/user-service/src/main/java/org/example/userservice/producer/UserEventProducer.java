package org.example.userservice.producer;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.userservice.dto.event.PasswordEvent;
import org.example.userservice.dto.event.UserEvent;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void sendUserCreatedEvent(String userId, String email, String username, String password) {
        UserEvent event = new UserEvent(userId, email, username, password);
        kafkaTemplate.send("user-created", event);
        log.info("User created event sent for user: {}", username);
    }

    public void sendUserDeletedEvent(String userId, String email, String username) {
        UserEvent event = new UserEvent(userId, email, username, null);
        kafkaTemplate.send("user-deleted", event);
        log.info("User deleted event sent for user: {}", username);
    }

    public void sendPasswordUpdatedEvent(String userId, String email, String username, String newPassword) {
        PasswordEvent event = new PasswordEvent(userId, email, username, newPassword);
        kafkaTemplate.send("password-updated", event);
        log.info("Password updated event sent for user: {}", username);
    }
}
