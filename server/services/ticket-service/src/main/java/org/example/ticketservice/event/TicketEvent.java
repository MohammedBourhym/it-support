package org.example.ticketservice.event;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class TicketEvent {
    private String eventType; // CREATED, DELETED, ASSIGNED, UNASSIGNED, STATUS_CHANGED
    private UUID ticketId;
    private String ticketTitle;
    private UUID customerId;
    private UUID agentId;
    private String status;
    private String priority;
    private LocalDateTime timestamp;
    
    public TicketEvent(String eventType, UUID ticketId) {
        this.eventType = eventType;
        this.ticketId = ticketId;
        this.timestamp = LocalDateTime.now();
    }
}
