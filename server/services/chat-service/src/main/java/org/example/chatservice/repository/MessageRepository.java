package org.example.chatservice.repository;

import org.example.chatservice.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    // Find messages by conversation ID ordered by creation time
    List<Message> findByConversationIdOrderByCreatedAtAsc(Long conversationId);
    
    // Find messages by sender ID
    List<Message> findBySenderIdOrderByCreatedAtDesc(String senderId);
}
