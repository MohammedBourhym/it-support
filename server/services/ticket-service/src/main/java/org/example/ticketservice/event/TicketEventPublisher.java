package org.example.ticketservice.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class TicketEventPublisher {
    
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private static final String TOPIC = "ticket-events";
    
    public void publishEvent(TicketEvent event) {
        try {
            kafkaTemplate.send(TOPIC, event.getTicketId().toString(), event);
            log.info("Published event: {} for ticket: {}", event.getEventType(), event.getTicketId());
        } catch (Exception e) {
            log.error("Failed to publish event: {} for ticket: {}", event.getEventType(), event.getTicketId(), e);
        }
    }
}
