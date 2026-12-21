package org.example.ticketservice.mapper;

import org.example.ticketservice.dto.TicketDTO;
import org.example.ticketservice.enums.ImpactScope;
import org.example.ticketservice.enums.TicketPriority;
import org.example.ticketservice.enums.TicketStatus;
import org.example.ticketservice.model.Ticket;

import java.util.ArrayList;
import java.util.UUID;
import java.util.stream.Collectors;

public class TicketMapper {

    public static TicketDTO toDTO(Ticket ticket) {
        TicketDTO ticketDTO = new TicketDTO();
        ticketDTO.setId(String.valueOf(ticket.getId()));
        ticketDTO.setTitle(ticket.getTitle());
        ticketDTO.setDescription(ticket.getDescription());
        ticketDTO.setStatus(String.valueOf(ticket.getStatus()));
        ticketDTO.setCustomerId(String.valueOf(ticket.getCustomerId()));
        ticketDTO.setPriority(String.valueOf(ticket.getPriority()));
        ticketDTO.setCreatedAt(ticket.getCreatedAt().toString());
        ticketDTO.setUpdatedAt(ticket.getUpdatedAt().toString());
        ticketDTO.setImpact(String.valueOf(ticket.getImpact()));
        
        // Handle agents with null check
        if (ticket.getAssignedTo() != null) {
            ticketDTO.setAgentsId(ticket.getAssignedTo().stream()
                    .map(agent -> String.valueOf(agent))
                    .toList());
        } else {
            ticketDTO.setAgentsId(new ArrayList<>());
        }
        
        // Handle attachments with null check
        if (ticket.getAttachments() != null) {
            ticketDTO.setAttachments(ticket.getAttachments().stream()
                    .map(attachment -> String.valueOf(attachment))
                    .toList());
        } else {
            ticketDTO.setAttachments(new ArrayList<>());
        }
        
        return ticketDTO;
    }

    public static Ticket toEntity(TicketDTO ticketDTO) {
        Ticket ticket = new Ticket();
        
        // DON'T set ID - let JPA auto-generate it
        // Only set ID if it exists (for updates)
        if (ticketDTO.getId() != null && !ticketDTO.getId().trim().isEmpty() && !ticketDTO.getId().equals("null")) {
            ticket.setId(UUID.fromString(ticketDTO.getId()));
        }
        
        ticket.setTitle(ticketDTO.getTitle());
        ticket.setDescription(ticketDTO.getDescription());
        ticket.setStatus(TicketStatus.valueOf(ticketDTO.getStatus()));
        ticket.setCustomerId(UUID.fromString(ticketDTO.getCustomerId()));
        ticket.setImpact(ImpactScope.valueOf(ticketDTO.getImpact()));
        ticket.setPriority(TicketPriority.valueOf(ticketDTO.getPriority()));
        
        // Handle agents with null check
        if (ticketDTO.getAgentsId() != null && !ticketDTO.getAgentsId().isEmpty()) {
            ticket.setAssignedTo(ticketDTO.getAgentsId().stream()
                    .map(UUID::fromString)
                    .collect(Collectors.toList()));
        } else {
            ticket.setAssignedTo(new ArrayList<>());
        }
        
        // Handle attachments with null check
        if (ticketDTO.getAttachments() != null && !ticketDTO.getAttachments().isEmpty()) {
            ticket.setAttachments(new ArrayList<>(ticketDTO.getAttachments()));
        } else {
            ticket.setAttachments(new ArrayList<>());
        }
        
        return ticket;
    }
}
