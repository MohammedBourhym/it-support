package org.example.notificationservice.dto.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TicketEvent {
    private String ticketId;
    private String userId;
    private String userEmail;
    private String username;
    private String ticketTitle;
    private String priority;
    private String status;
    private String assignedTo;
    private String description;
    private String resolution;
    private String closedBy;
}
