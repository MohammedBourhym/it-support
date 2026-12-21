package org.example.chatservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.chatservice.Enums.MessageStatus;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageDto {
    private Long id;
    private String senderId;
    private String content;
    private MessageStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime editedAt;
    private List<AttachmentDto> attachments;
}
