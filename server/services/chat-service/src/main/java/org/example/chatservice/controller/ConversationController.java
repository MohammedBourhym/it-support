package org.example.chatservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.dto.ConversationDto;
import org.example.chatservice.dto.ParticipantDto;
import org.example.chatservice.model.Conversation;
import org.example.chatservice.model.Participant;
import org.example.chatservice.service.ConversationService;
import org.example.chatservice.service.DtoMapperService;
import org.example.chatservice.Enums.Role;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/chats/conversations")
@CrossOrigin(originPatterns = "*", allowCredentials = "true")
@RequiredArgsConstructor
public class ConversationController {
    
    private final ConversationService conversationService;
    private final DtoMapperService dtoMapperService;
    
    @PostMapping
    public ResponseEntity<ConversationDto> createConversation(@RequestParam String ticketId, 
                                                          @RequestParam String title) {
        Conversation conversation = conversationService.createConversation(ticketId, title);
        ConversationDto dto = dtoMapperService.toConversationDto(conversation);
        return ResponseEntity.ok(dto);
    }
    
    @PostMapping("/{conversationId}/participants")
    public ResponseEntity<ParticipantDto> addParticipant(@PathVariable Long conversationId,
                                                     @RequestParam String userId,
                                                     @RequestParam String userName,
                                                     @RequestParam Role role) {
        Participant participant = conversationService.addParticipant(conversationId, userId, userName, role);
        ParticipantDto dto = dtoMapperService.toParticipantDto(participant);
        return ResponseEntity.ok(dto);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ConversationDto> getConversation(@PathVariable String id) {
        // Try to parse as Long first (conversation ID)
        try {
            Long conversationId = Long.parseLong(id);
            Conversation conversation = conversationService.getById(conversationId);
            ConversationDto dto = dtoMapperService.toConversationDto(conversation);
            return ResponseEntity.ok(dto);
        } catch (NumberFormatException e) {
            // If it's not a number, treat it as a ticketId (UUID)
            Optional<Conversation> conversation = conversationService.getByTicketId(id);
            return conversation.map(c -> ResponseEntity.ok(dtoMapperService.toConversationDto(c)))
                              .orElse(ResponseEntity.notFound().build());
        }
    }
    
    @GetMapping("/ticket/{ticketId}")
    public ResponseEntity<ConversationDto> getConversationByTicket(@PathVariable String ticketId) {
        Optional<Conversation> conversation = conversationService.getByTicketId(ticketId);
        return conversation.map(c -> ResponseEntity.ok(dtoMapperService.toConversationDto(c)))
                          .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping
    public ResponseEntity<List<ConversationDto>> getActiveConversations() {
        List<Conversation> conversations = conversationService.getActiveConversations();
        List<ConversationDto> dtos = dtoMapperService.toConversationDtos(conversations);
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/{conversationId}/participants")
    public ResponseEntity<List<ParticipantDto>> getParticipants(@PathVariable Long conversationId) {
        List<Participant> participants = conversationService.getParticipants(conversationId);
        List<ParticipantDto> dtos = participants.stream()
                .map(dtoMapperService::toParticipantDto)
                .toList();
        return ResponseEntity.ok(dtos);
    }
}
