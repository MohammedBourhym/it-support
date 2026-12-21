package org.example.chatservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.dto.MessageDto;
import org.example.chatservice.model.Message;
import org.example.chatservice.service.DtoMapperService;
import org.example.chatservice.service.MessageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(originPatterns = "*", allowCredentials = "true")
@RequiredArgsConstructor
public class MessageController {
    
    private final MessageService messageService;
    private final DtoMapperService dtoMapperService;
    
    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<MessageDto> sendMessage(
            @RequestParam Long conversationId,
            @RequestParam String senderId,
            @RequestParam String content,
            @RequestParam(value = "attachments", required = false) MultipartFile[] attachments) {
        
        Message message = messageService.sendMessage(conversationId, senderId, content, attachments);
        MessageDto dto = dtoMapperService.toMessageDto(message);
        return ResponseEntity.ok(dto);
    }
    
    @GetMapping("/conversation/{conversationId}")
    public ResponseEntity<List<MessageDto>> getConversationMessages(@PathVariable Long conversationId) {
        List<Message> messages = messageService.getConversationMessages(conversationId);
        List<MessageDto> dtos = messages.stream()
                .map(dtoMapperService::toMessageDto)
                .toList();
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/user/{senderId}")
    public ResponseEntity<List<MessageDto>> getUserMessages(@PathVariable String senderId) {
        List<Message> messages = messageService.getUserMessages(senderId);
        List<MessageDto> dtos = messages.stream()
                .map(dtoMapperService::toMessageDto)
                .toList();
        return ResponseEntity.ok(dtos);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<MessageDto> getMessage(@PathVariable Long id) {
        Message message = messageService.getById(id);
        MessageDto dto = dtoMapperService.toMessageDto(message);
        return ResponseEntity.ok(dto);
    }
    
    @PutMapping("/{messageId}")
    public ResponseEntity<MessageDto> updateMessage(@PathVariable Long messageId,
                                                @RequestParam String content) {
        Message message = messageService.updateMessage(messageId, content);
        MessageDto dto = dtoMapperService.toMessageDto(message);
        return ResponseEntity.ok(dto);
    }
    
    @DeleteMapping("/{messageId}")
    public ResponseEntity<Void> deleteMessage(@PathVariable Long messageId) {
        messageService.deleteMessage(messageId);
        return ResponseEntity.ok().build();
    }
}
