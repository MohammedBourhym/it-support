package org.example.ticketservice.exception;

import java.util.UUID;

public class TicketNotFoundException extends RuntimeException {
    
    private final UUID ticketId;
    
    public TicketNotFoundException(UUID ticketId) {
        super("Ticket not found with id: " + ticketId);
        this.ticketId = ticketId;
    }
    
    public TicketNotFoundException(String message) {
        super(message);
        this.ticketId = null;
    }
    
    public UUID getTicketId() {
        return ticketId;
    }
}
