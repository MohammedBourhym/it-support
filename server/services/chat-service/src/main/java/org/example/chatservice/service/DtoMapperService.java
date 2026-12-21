package org.example.chatservice.service;

import org.example.chatservice.dto.*;
import org.example.chatservice.model.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DtoMapperService {

    public ConversationDto toConversationDto(Conversation conversation) {
        if (conversation == null) {
            return null;
        }

        ConversationDto dto = new ConversationDto();
        dto.setId(conversation.getId());
        dto.setTicketId(conversation.getTicketId());
        dto.setTitle(conversation.getTitle());
        dto.setCreatedAt(conversation.getCreatedAt());
        dto.setUpdatedAt(conversation.getUpdatedAt());
        dto.setActive(conversation.getActive());
        
        // Map participants
        if (conversation.getParticipants() != null) {
            dto.setParticipants(conversation.getParticipants().stream()
                    .map(this::toParticipantDto)
                    .collect(Collectors.toList()));
        }
        
        // Map messages (without circular reference)
        if (conversation.getMessages() != null) {
            dto.setMessages(conversation.getMessages().stream()
                    .map(this::toMessageDto)
                    .collect(Collectors.toList()));
        }
        
        return dto;
    }

    public MessageDto toMessageDto(Message message) {
        if (message == null) {
            return null;
        }

        MessageDto dto = new MessageDto();
        dto.setId(message.getId());
        dto.setSenderId(message.getSenderId());
        dto.setContent(message.getContent());
        dto.setStatus(message.getStatus());
        dto.setCreatedAt(message.getCreatedAt());
        dto.setEditedAt(message.getEditedAt());
        
        // Map attachments
        if (message.getAttachments() != null) {
            dto.setAttachments(message.getAttachments().stream()
                    .map(this::toAttachmentDto)
                    .collect(Collectors.toList()));
        }
        
        return dto;
    }

    public AttachmentDto toAttachmentDto(Attachment attachment) {
        if (attachment == null) {
            return null;
        }

        AttachmentDto dto = new AttachmentDto();
        dto.setId(attachment.getId());
        dto.setFileName(attachment.getFileName());
        dto.setFileUrl(attachment.getFileUrl());
        dto.setFileType(attachment.getFileType());
        dto.setFileSize(attachment.getFileSize());
        dto.setUploadedAt(attachment.getUploadedAt());
        
        return dto;
    }

    public ParticipantDto toParticipantDto(Participant participant) {
        if (participant == null) {
            return null;
        }

        ParticipantDto dto = new ParticipantDto();
        dto.setId(participant.getId());
        dto.setUserId(participant.getUserId());
        dto.setRole(participant.getRole());
        dto.setJoinedAt(participant.getJoinedAt());
        
        return dto;
    }

    public List<ConversationDto> toConversationDtos(List<Conversation> conversations) {
        if (conversations == null) {
            return null;
        }
        
        return conversations.stream()
                .map(this::toConversationDto)
                .collect(Collectors.toList());
    }
}
