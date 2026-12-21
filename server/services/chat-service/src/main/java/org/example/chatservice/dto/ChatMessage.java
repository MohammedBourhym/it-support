package org.example.chatservice.dto;

import lombok.Data;

@Data
public class ChatMessage {
    private String senderId;
    private String content;
    private String type; // MESSAGE, JOIN, LEAVE, TYPING
    private String userName;
    private Long conversationId;
}
