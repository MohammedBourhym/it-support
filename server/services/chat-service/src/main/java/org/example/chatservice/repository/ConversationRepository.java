package org.example.chatservice.repository;

import org.example.chatservice.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    
    // Find conversation by ticket ID
    Optional<Conversation> findByTicketId(String ticketId);
    
    // Find active conversations
    List<Conversation> findByActiveOrderByUpdatedAtDesc(Boolean active);
}
