package org.example.notificationservice.dto.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PasswordEvent {
    private String userId;
    private String email;
    private String username;
    private String newPassword;
}
