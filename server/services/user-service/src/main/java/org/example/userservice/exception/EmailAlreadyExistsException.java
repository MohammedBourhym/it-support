package org.example.userservice.exception;

public class EmailAlreadyExistsException extends RuntimeException {
    
    private final String email;
    
    public EmailAlreadyExistsException(String email) {
        super("Email already exists: " + email);
        this.email = email;
    }
    
    public EmailAlreadyExistsException(String email, String message) {
        super(message);
        this.email = email;
    }
    
    public String getEmail() {
        return email;
    }
}