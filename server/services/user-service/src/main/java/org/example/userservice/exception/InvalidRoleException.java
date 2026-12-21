package org.example.userservice.exception;

public class InvalidRoleException extends RuntimeException {
    
    private final String role;
    
    public InvalidRoleException(String role) {
        super("Invalid role: " + role);
        this.role = role;
    }
    
    public InvalidRoleException(String role, String message) {
        super(message);
        this.role = role;
    }
    
    public String getRole() {
        return role;
    }
}