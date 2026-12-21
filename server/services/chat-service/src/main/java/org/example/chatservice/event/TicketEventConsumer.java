package org.example.chatservice.event;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.chatservice.model.Conversation;
import org.example.chatservice.service.ConversationService;
import org.example.chatservice.Enums.Role;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class TicketEventConsumer {
    
    private final ConversationService conversationService;
    
    @KafkaListener(topics = "ticket-events", groupId = "chat-service-group")
    public void handleTicketEvent(TicketEvent event) {
        log.info("Received ticket event: {} for ticket: {}", event.getEventType(), event.getTicketId());
        
        try {
            switch (event.getEventType()) {
                case "CREATED" -> handleTicketCreated(event);
                case "ASSIGNED" -> handleAgentAssigned(event);
                case "UNASSIGNED" -> handleAgentUnassigned(event);
                case "DELETED" -> handleTicketDeleted(event);
                case "STATUS_CHANGED" -> handleStatusChanged(event);
                default -> log.warn("Unknown event type: {}", event.getEventType());
            }
        } catch (Exception e) {
            log.error("Error processing ticket event: {}", event.getEventType(), e);
        }
    }
    
    private void handleTicketCreated(TicketEvent event) {
        log.info("Creating conversation for new ticket: {}", event.getTicketId());
        
        // Check if conversation already exists
        Optional<Conversation> existingConversation = conversationService.getByTicketId(event.getTicketId().toString());
        if (existingConversation.isPresent()) {
            log.info("Conversation already exists for ticket: {}", event.getTicketId());
            return;
        }
        
        // Create new conversation
        String title = "Support for: " + (event.getTicketTitle() != null ? event.getTicketTitle() : "Ticket #" + event.getTicketId());
        Conversation conversation = conversationService.createConversation(event.getTicketId().toString(), title);
        
        // Add customer as participant
        if (event.getCustomerId() != null) {
            conversationService.addParticipant(
                conversation.getId(), 
                event.getCustomerId().toString(), 
                "Customer", 
                Role.CUSTOMER
            );
        }
        
        log.info("Created conversation {} for ticket {}", conversation.getId(), event.getTicketId());
    }
    
    private void handleAgentAssigned(TicketEvent event) {
        log.info("Adding agent {} to conversation for ticket: {}", event.getAgentId(), event.getTicketId());
        
        Optional<Conversation> conversationOpt = conversationService.getByTicketId(event.getTicketId().toString());
        if (conversationOpt.isEmpty()) {
            log.warn("No conversation found for ticket: {}", event.getTicketId());
            return;
        }
        
        Conversation conversation = conversationOpt.get();
        
        // Add agent as participant
        if (event.getAgentId() != null) {
            conversationService.addParticipant(
                conversation.getId(),
                event.getAgentId().toString(),
                "Support Agent",
                Role.SUPPORT_AGENT
            );
        }
        
        log.info("Added agent {} to conversation {}", event.getAgentId(), conversation.getId());
    }
    
    private void handleAgentUnassigned(TicketEvent event) {
        log.info("Removing agent {} from conversation for ticket: {}", event.getAgentId(), event.getTicketId());
        
        Optional<Conversation> conversationOpt = conversationService.getByTicketId(event.getTicketId().toString());
        if (conversationOpt.isEmpty()) {
            log.warn("No conversation found for ticket: {}", event.getTicketId());
            return;
        }
        
        // For simplicity, we won't remove the agent from conversation
        // They can still see the chat history for context
        log.info("Agent {} unassigned from ticket {} (keeping in conversation for history)", 
                event.getAgentId(), event.getTicketId());
    }
    
    private void handleTicketDeleted(TicketEvent event) {
        log.info("Handling deletion for ticket: {}", event.getTicketId());
        
        Optional<Conversation> conversationOpt = conversationService.getByTicketId(event.getTicketId().toString());
        if (conversationOpt.isEmpty()) {
            log.warn("No conversation found for ticket: {}", event.getTicketId());
            return;
        }
        
        // Mark conversation as inactive instead of deleting
        // This preserves chat history
        log.info("Ticket {} deleted, conversation preserved for history", event.getTicketId());
    }
    
    private void handleStatusChanged(TicketEvent event) {
        log.info("Ticket {} status changed to: {}", event.getTicketId(), event.getStatus());
        
        // Could send a system message to the conversation about status change
        Optional<Conversation> conversationOpt = conversationService.getByTicketId(event.getTicketId().toString());
        if (conversationOpt.isPresent()) {
            log.info("Status change notification for conversation {} - ticket status: {}", 
                    conversationOpt.get().getId(), event.getStatus());
        }
    }
}
