package org.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.model.Conversation;
import org.example.chatservice.model.Participant;
import org.example.chatservice.repository.ConversationRepository;
import org.example.chatservice.repository.ParticipantRepository;
import org.example.chatservice.Enums.Role;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ConversationService {
    
    private final ConversationRepository conversationRepository;
    private final ParticipantRepository participantRepository;
    
    public Conversation createConversation(String ticketId, String title) {
        Conversation conversation = new Conversation();
        conversation.setTicketId(ticketId);
        conversation.setTitle(title);
        conversation.setActive(true);
        return conversationRepository.save(conversation);
    }
    
    public Participant addParticipant(Long conversationId, String userId, String userName, Role role) {
        Conversation conversation = getById(conversationId);
        
        Participant participant = new Participant();
        participant.setUserId(userId);
        participant.setUserName(userName);
        participant.setRole(role);
        participant.setConversation(conversation);
        participant.setActive(true);
        
        return participantRepository.save(participant);
    }

 
    public Conversation getById(Long id) {
        return conversationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));
    }
    
    public Optional<Conversation> getByTicketId(String ticketId) {
        return conversationRepository.findByTicketId(ticketId);
    }
    
    public List<Conversation> getActiveConversations() {
        return conversationRepository.findByActiveOrderByUpdatedAtDesc(true);
    }
    
    public List<Participant> getParticipants(Long conversationId) {
        return participantRepository.findByConversationIdAndActiveOrderByJoinedAtAsc(conversationId, true);
    }
}
