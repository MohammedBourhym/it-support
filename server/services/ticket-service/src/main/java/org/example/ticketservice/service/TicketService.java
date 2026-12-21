package org.example.ticketservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.ticketservice.enums.TicketStatus;
import org.example.ticketservice.enums.TicketPriority;
import org.example.ticketservice.enums.ImpactScope;
import org.example.ticketservice.event.TicketEvent;
import org.example.ticketservice.event.TicketEventPublisher;
import org.example.ticketservice.model.Ticket;
import org.example.ticketservice.repository.TicketRepository;
import org.example.ticketservice.utils.TicketState;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TicketService {
    
    private final TicketRepository ticketRepository;
    private final TicketEventPublisher eventPublisher;

    // Create ticket
    public Ticket createTicket(Ticket ticket) {
        validateTicketForCreation(ticket);
  
            ticket.setStatus(TicketStatus.OPEN);
        
        if (ticket.getPriority() == null) {
            ticket.setPriority(TicketPriority.LOW);
        }
        if (ticket.getImpact() == null) {
            ticket.setImpact(ImpactScope.INDIVIDUAL);
        }
        
        log.info("Creating new ticket with title: {}", ticket.getTitle());
        Ticket savedTicket = ticketRepository.save(ticket);
        
        // Publish ticket created event
        TicketEvent event = new TicketEvent("CREATED", savedTicket.getId());
        event.setTicketTitle(savedTicket.getTitle());
        event.setCustomerId(savedTicket.getCustomerId());
        event.setStatus(savedTicket.getStatus().toString());
        event.setPriority(savedTicket.getPriority().toString());
        eventPublisher.publishEvent(event);
        
        return savedTicket;
    }

    // Find methods
    public List<Ticket> findAll() {
        return ticketRepository.findAll();
    }

    public Optional<Ticket> findById(UUID id) {
        return ticketRepository.findById(id);
    }

    public Ticket findByIdOrThrow(UUID id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + id));
    }

    public List<Ticket> findByCustomerId(UUID customerId) {
        return ticketRepository.findByCustomerId(customerId);
    }

    public List<Ticket> findByStatus(TicketStatus status) {
        return ticketRepository.findByStatus(status);
    }

    public List<Ticket> findByPriority(TicketPriority priority) {
        return ticketRepository.findByPriority(priority);
    }

    // Find tickets assigned to a specific agent
    public List<Ticket> findByAgentId(UUID agentId) {
        return ticketRepository.findAll().stream()
                .filter(ticket -> ticket.getAssignedTo() != null && 
                                 ticket.getAssignedTo().contains(agentId))
                .toList();
    }

    // Find unassigned tickets
    public List<Ticket> findUnassignedTickets() {
        return ticketRepository.findAll().stream()
                .filter(ticket -> ticket.getAssignedTo() == null || 
                                 ticket.getAssignedTo().isEmpty())
                .toList();
    }

    // Update methods
    public Ticket updateTicket(UUID id, Ticket ticketDetails) {
        Ticket existingTicket = findByIdOrThrow(id);
        
        // Update only allowed fields
        existingTicket.setTitle(ticketDetails.getTitle());
        existingTicket.setDescription(ticketDetails.getDescription());
        existingTicket.setPriority(ticketDetails.getPriority());
        existingTicket.setImpact(ticketDetails.getImpact());
        
        // Update attachments if provided
        if (ticketDetails.getAttachments() != null) {
            existingTicket.setAttachments(ticketDetails.getAttachments());
        }
        
        if (ticketDetails.getLastUpdatedBy() != null) {
            existingTicket.setLastUpdatedBy(ticketDetails.getLastUpdatedBy());
        }
        
        log.info("Updated ticket with id: {}", id);
        return ticketRepository.save(existingTicket);
    }

    // Status management
    public Ticket updateTicketStatus(UUID id, TicketStatus newStatus, UUID updatedBy) {
        Ticket ticket = findByIdOrThrow(id);
        TicketStatus oldStatus = ticket.getStatus();
        
        validateStatusTransition(oldStatus, newStatus);
        
        ticket.setStatus(newStatus);
        ticket.setLastUpdatedBy(updatedBy);
        
        log.info("Updated ticket {} status from {} to {}", id, oldStatus, newStatus);
        Ticket savedTicket = ticketRepository.save(ticket);
        
        // Publish status change event
        TicketEvent event = new TicketEvent("STATUS_CHANGED", id);
        event.setTicketTitle(savedTicket.getTitle());
        event.setCustomerId(savedTicket.getCustomerId());
        event.setStatus(newStatus.toString());
        eventPublisher.publishEvent(event);
        
        return savedTicket;
    }

    // Agent assignment management (supports multiple agents)
    public Ticket addAgentToTicket(UUID ticketId, UUID agentId) {
        Ticket ticket = findByIdOrThrow(ticketId);
        
        if (ticket.getStatus() == TicketStatus.CLOSED) {
            throw new RuntimeException("Cannot assign agent to closed ticket");
        }
        
        List<UUID> assignedTo = ticket.getAssignedTo();
        if (assignedTo == null) {
            assignedTo = new ArrayList<>();
            ticket.setAssignedTo(assignedTo);
        }
        
        if (!assignedTo.contains(agentId)) {
            assignedTo.add(agentId);
            
            // Auto-update status to IN_PROGRESS if it's OPEN
            if (ticket.getStatus() == TicketStatus.OPEN) {
                ticket.setStatus(TicketStatus.IN_PROGRESS);
            }
            
            log.info("Added agent {} to ticket {}", agentId, ticketId);
        }
        
        Ticket savedTicket = ticketRepository.save(ticket);
        
        // Publish agent assigned event
        TicketEvent event = new TicketEvent("ASSIGNED", ticketId);
        event.setTicketTitle(savedTicket.getTitle());
        event.setCustomerId(savedTicket.getCustomerId());
        event.setAgentId(agentId);
        event.setStatus(savedTicket.getStatus().toString());
        eventPublisher.publishEvent(event);
        
        return savedTicket;
    }

    public Ticket removeAgentFromTicket(UUID ticketId, UUID agentId) {
        Ticket ticket = findByIdOrThrow(ticketId);
        
        List<UUID> assignedTo = ticket.getAssignedTo();
        if (assignedTo != null && assignedTo.contains(agentId)) {
            assignedTo.remove(agentId);
            
            // If no agents left and status is IN_PROGRESS, revert to OPEN
            if (assignedTo.isEmpty() && ticket.getStatus() == TicketStatus.IN_PROGRESS) {
                ticket.setStatus(TicketStatus.OPEN);
            }
            
            log.info("Removed agent {} from ticket {}", agentId, ticketId);
        }
        
        Ticket savedTicket = ticketRepository.save(ticket);
        
        // Publish agent unassigned event
        TicketEvent event = new TicketEvent("UNASSIGNED", ticketId);
        event.setTicketTitle(savedTicket.getTitle());
        event.setCustomerId(savedTicket.getCustomerId());
        event.setAgentId(agentId);
        event.setStatus(savedTicket.getStatus().toString());
        eventPublisher.publishEvent(event);
        
        return savedTicket;
    }

    // Resolution management
    public Ticket resolveTicket(UUID ticketId, UUID resolvedBy) {
        Ticket ticket = findByIdOrThrow(ticketId);
        
        if (ticket.getStatus() == TicketStatus.CLOSED) {
            throw new RuntimeException("Cannot resolve a closed ticket");
        }
        
        ticket.setStatus(TicketStatus.RESOLVED);
        ticket.setResolvedAt(LocalDateTime.now());
        ticket.setLastUpdatedBy(resolvedBy);
        
        log.info("Resolved ticket {} by user {}", ticketId, resolvedBy);
        return ticketRepository.save(ticket);
    }

    public Ticket closeTicket(UUID ticketId, UUID closedBy) {
        Ticket ticket = findByIdOrThrow(ticketId);
        
        ticket.setStatus(TicketStatus.CLOSED);
        ticket.setClosedAt(LocalDateTime.now());
        ticket.setLastUpdatedBy(closedBy);
        
        log.info("Closed ticket {} by user {}", ticketId, closedBy);
        return ticketRepository.save(ticket);
    }

    public Ticket reopenTicket(UUID ticketId, UUID reopenedBy) {
        Ticket ticket = findByIdOrThrow(ticketId);
        
        if (ticket.getStatus() != TicketStatus.CLOSED && ticket.getStatus() != TicketStatus.RESOLVED) {
            throw new RuntimeException("Can only reopen closed or resolved tickets");
        }
        
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setResolvedAt(null);
        ticket.setClosedAt(null);
        ticket.setLastUpdatedBy(reopenedBy);
        
        log.info("Reopened ticket {} by user {}", ticketId, reopenedBy);
        return ticketRepository.save(ticket);
    }

    // Delete ticket
    public void deleteTicket(UUID id) {
        if (!ticketRepository.existsById(id)) {
            throw new RuntimeException("Ticket not found with id: " + id);
        }
        
        log.info("Deleting ticket with id: {}", id);
        ticketRepository.deleteById(id);
        
        // Publish ticket deleted event
        TicketEvent event = new TicketEvent("DELETED", id);
        eventPublisher.publishEvent(event);
    }

    // Attachment management
    public Ticket addAttachment(UUID ticketId, String attachmentUrl) {
        Ticket ticket = findByIdOrThrow(ticketId);
        ticket.getAttachments().add(attachmentUrl);
        
        log.info("Added attachment to ticket {}", ticketId);
        return ticketRepository.save(ticket);
    }

    public Ticket removeAttachment(UUID ticketId, String attachmentUrl) {
        Ticket ticket = findByIdOrThrow(ticketId);
        ticket.getAttachments().remove(attachmentUrl);
        
        log.info("Removed attachment from ticket {}", ticketId);
        return ticketRepository.save(ticket);
    }

    public Ticket updateTicketState(UUID ticketId,TicketStatus newState,UUID userId,String role){
        Ticket ticket=ticketRepository.findById(ticketId).orElseThrow(()->new RuntimeException("Ticket not found"));

        if(!TicketState.canTransition(ticket.getStatus(),newState,role)){
            throw new IllegalStateException("Role " + role + " cannot change " +
                    ticket.getStatus() + " → " + newState);
        }

        TicketStatus previousState=ticket.getStatus();
        ticket.setStatus(newState);
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        return ticket;
    }
    // Helper methods
    public boolean isTicketAssignedToAgent(UUID ticketId, UUID agentId) {
        Ticket ticket = findByIdOrThrow(ticketId);
        return ticket.getAssignedTo() != null && ticket.getAssignedTo().contains(agentId);
    }

    public List<UUID> getAssignedAgents(UUID ticketId) {
        Ticket ticket = findByIdOrThrow(ticketId);
        return ticket.getAssignedTo() != null ? ticket.getAssignedTo() : new ArrayList<>();
    }

    // Validation methods
    private void validateTicketForCreation(Ticket ticket) {
        if (ticket.getCustomerId() == null) {
            throw new RuntimeException("Customer ID is required");
        }
        if (ticket.getTitle() == null || ticket.getTitle().trim().isEmpty()) {
            throw new RuntimeException("Title is required");
        }
        if (ticket.getDescription() == null || ticket.getDescription().trim().isEmpty()) {
            throw new RuntimeException("Description is required");
        }
    }

    private void validateStatusTransition(TicketStatus from, TicketStatus to) {
        // Define valid status transitions
        boolean isValidTransition = switch (from) {
            case OPEN -> to == TicketStatus.IN_PROGRESS || to == TicketStatus.CLOSED;
            case IN_PROGRESS -> to == TicketStatus.RESOLVED || to == TicketStatus.OPEN || to == TicketStatus.CLOSED;
            case RESOLVED -> to == TicketStatus.CLOSED || to == TicketStatus.OPEN;
            case CLOSED -> to == TicketStatus.OPEN; // Allow reopening
        };
        
        if (!isValidTransition) {
            throw new RuntimeException(
                String.format("Invalid status transition from %s to %s", from, to));
        }
    }

    // Statistics methods
    public long countTickets() {
        return ticketRepository.count();
    }

    public long countTicketsByStatus(TicketStatus status) {
        return ticketRepository.countByStatus(status);
    }

    public long countTicketsByCustomer(UUID customerId) {
        return ticketRepository.countByCustomerId(customerId);
    }
}
