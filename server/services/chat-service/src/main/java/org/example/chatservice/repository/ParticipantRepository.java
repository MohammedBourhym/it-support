package org.example.chatservice.repository;

import org.example.chatservice.model.Participant;
import org.example.chatservice.Enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParticipantRepository extends JpaRepository<Participant, Long> {
    
    // Find participants by conversation ID
    List<Participant> findByConversationIdAndActiveOrderByJoinedAtAsc(Long conversationId, Boolean active);
    
    // Find participant by conversation and user ID
    Optional<Participant> findByConversationIdAndUserId(Long conversationId, String userId);
    
    // Find participants by user ID
    List<Participant> findByUserIdAndActiveOrderByJoinedAtDesc(String userId, Boolean active);
}
