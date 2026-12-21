package org.example.userservice.exception;

import java.util.UUID;

public class UserNotFoundException extends RuntimeException {
    
    private final String identifier;
    
    public UserNotFoundException(UUID id) {
        super("User not found with id: " + id);
        this.identifier = id.toString();
    }
    
    public UserNotFoundException(String email) {
        super("User not found with email: " + email);
        this.identifier = email;
    }
    
    public UserNotFoundException(String message, String identifier) {
        super(message);
        this.identifier = identifier;
    }
    
    public String getIdentifier() {
        return identifier;
    }
}