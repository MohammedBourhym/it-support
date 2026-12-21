package org.example.userservice.exception;

public class CompanyAlreadyExistsException extends RuntimeException {
    
    public CompanyAlreadyExistsException(String email) {
        super("Company with email already exists: " + email);
    }
}
