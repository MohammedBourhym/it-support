package org.example.userservice.exception;

import java.util.UUID;

public class CompanyHasCustomersException extends RuntimeException {
    
    public CompanyHasCustomersException(UUID companyId) {
        super("Cannot delete company. It has associated customers. Company ID: " + companyId);
    }
}
