package org.example.ticketservice.exception;

public class InvalidTicketOperationException extends RuntimeException {
    
    public InvalidTicketOperationException(String message) {
        super(message);
    }
    
    public InvalidTicketOperationException(String message, Throwable cause) {
        super(message, cause);
    }
}
