package org.example.userservice.dto.response;

import lombok.Data;

@Data
public class UserResponseDTO {
    private String id;
    private String fullName;
    private String email;
    private String phone;
    private String avatar;
    private String createdAt;
    private String updatedAt;
    private String role; // e.g., "ADMIN", "AGENT", "CUSTOMER"
    private boolean active;
}
