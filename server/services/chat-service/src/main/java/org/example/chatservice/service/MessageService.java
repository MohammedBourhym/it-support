package org.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.model.Attachment;
import org.example.chatservice.model.Message;
import org.example.chatservice.model.Conversation;
import org.example.chatservice.repository.MessageRepository;
import org.example.chatservice.Enums.MessageStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {
    
    private final MessageRepository messageRepository;
    private final ConversationService conversationService;
    private final SimpMessagingTemplate messagingTemplate;
    private final S3Service s3Service;
    
    /**
     * Send message without attachments (for WebSocket)
     */
    public Message sendMessage(Long conversationId, String senderId, String content) {
        return sendMessage(conversationId, senderId, content, null);
    }
    
    /**
     * Send message with optional attachments (for REST API with multipart)
     */
    public Message sendMessage(Long conversationId, String senderId, String content, MultipartFile[] files) {
        try {
            Conversation conversation = conversationService.getById(conversationId);
            
            Message message = new Message();
            message.setSenderId(senderId);
            message.setContent(content);
            message.setConversation(conversation);
            message.setStatus(MessageStatus.SENT);
            
            // Handle file attachments
            if (files != null && files.length > 0) {
                List<Attachment> attachments = new ArrayList<>();
                for (MultipartFile file : files) {
                    if (!file.isEmpty()) {
                        String fileUrl = s3Service.uploadFile(file, "chat-attachments");
                        
                        Attachment attachment = new Attachment();
                        attachment.setFileName(file.getOriginalFilename());
                        attachment.setFileUrl(fileUrl);
                        attachment.setFileType(file.getContentType());
                        attachment.setFileSize(file.getSize());
                        attachment.setMessage(message);
                        
                        attachments.add(attachment);
                    }
                }
                message.setAttachments(attachments);
            }
            
            Message savedMessage = messageRepository.save(message);
            
            // Broadcast message via WebSocket
            messagingTemplate.convertAndSend("/topic/conversation/" + conversationId, savedMessage);
            
            return savedMessage;
        } catch (Exception e) {
            throw new RuntimeException("Failed to send message", e);
        }
    }
    
    public List<Message> getConversationMessages(Long conversationId) {
        return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
    }
    
    public List<Message> getUserMessages(String senderId) {
        return messageRepository.findBySenderIdOrderByCreatedAtDesc(senderId);
    }
    
    public Message getById(Long id) {
        return messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
    }
    
    public Message updateMessage(Long messageId, String newContent) {
        Message message = getById(messageId);
        message.setContent(newContent);
        return messageRepository.save(message);
    }
    
    public void deleteMessage(Long messageId) {
        Message message = getById(messageId);
        
        // Delete attachments from S3
        if (message.getAttachments() != null && !message.getAttachments().isEmpty()) {
            for (Attachment attachment : message.getAttachments()) {
                try {
                    s3Service.deleteFile(attachment.getFileUrl());
                } catch (Exception e) {
                    // Log error but continue deletion
                    System.err.println("Failed to delete S3 file: " + attachment.getFileUrl());
                }
            }
        }
        
        messageRepository.deleteById(messageId);
    }
}
