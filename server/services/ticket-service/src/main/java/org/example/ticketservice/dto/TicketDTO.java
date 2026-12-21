package org.example.ticketservice.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.example.ticketservice.model.Ticket;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class TicketDTO {
    private String id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private String createdAt;
    private String updatedAt;
    private String customerId;
    private String impact;
    private String category;
    
    @JsonProperty("assignedTo")
    private List<String> agentsId;
    
    private List<String> attachments;
    
    public static TicketDTO toDTO(Ticket ticket) {
        TicketDTO dto = new TicketDTO();
        dto.setId(ticket.getId().toString());
        dto.setTitle(ticket.getTitle());
        dto.setDescription(ticket.getDescription());
        dto.setStatus(ticket.getStatus().toString());
        dto.setPriority(ticket.getPriority().toString());
        dto.setCreatedAt(ticket.getCreatedAt().toString());
        dto.setUpdatedAt(ticket.getUpdatedAt().toString());
        dto.setCustomerId(ticket.getCustomerId().toString());
        dto.setImpact(ticket.getImpact().toString());
        dto.setAgentsId(ticket.getAssignedTo() != null ? 
            ticket.getAssignedTo().stream().map(Object::toString).toList() : List.of());
        dto.setAttachments(ticket.getAttachments()!= null ? 
            ticket.getAttachments().stream().map(Object::toString).toList() : List.of());
        return dto;
    }
}
