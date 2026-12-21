package org.example.chatservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.model.Message;
import org.example.chatservice.service.MessageService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.Map;

@Controller
@RequiredArgsConstructor
@CrossOrigin(originPatterns = "*", allowCredentials = "true")
public class ChatWebSocketController {
    
    private final MessageService messageService;
    
    /**
     * Handle sending messages via WebSocket
     */
    @MessageMapping("/chat.sendMessage/{conversationId}")
    @SendTo("/topic/conversation/{conversationId}")
    public Message sendMessage(@DestinationVariable Long conversationId, 
                              @Payload Map<String, String> messageData) {
        String senderId = messageData.get("senderId");
        String content = messageData.get("content");
        
        // Save message to database
        Message message = messageService.sendMessage(conversationId, senderId, content);
        
        // Message will be automatically sent to subscribers of /topic/conversation/{conversationId}
        return message;
    }
    
    /**
     * Handle user joining a conversation
     */
    @MessageMapping("/chat.addUser/{conversationId}")
    @SendTo("/topic/conversation/{conversationId}")
    public Map<String, Object> addUser(@DestinationVariable Long conversationId,
                                       @Payload Map<String, String> userData) {
        String userId = userData.get("userId");
        String userName = userData.get("userName");
        
        return Map.of(
            "type", "USER_JOINED",
            "userId", userId,
            "userName", userName,
            "conversationId", conversationId
        );
    }
    
    /**
     * Handle user leaving a conversation
     */
    @MessageMapping("/chat.removeUser/{conversationId}")
    @SendTo("/topic/conversation/{conversationId}")
    public Map<String, Object> removeUser(@DestinationVariable Long conversationId,
                                          @Payload Map<String, String> userData) {
        String userId = userData.get("userId");
        String userName = userData.get("userName");
        
        return Map.of(
            "type", "USER_LEFT",
            "userId", userId,
            "userName", userName,
            "conversationId", conversationId
        );
    }
    
    /**
     * Handle typing indicators
     */
    @MessageMapping("/chat.typing/{conversationId}")
    @SendTo("/topic/conversation/{conversationId}/typing")
    public Map<String, Object> handleTyping(@DestinationVariable Long conversationId,
                                            @Payload Map<String, String> typingData) {
        String userId = typingData.get("userId");
        String userName = typingData.get("userName");
        boolean isTyping = Boolean.parseBoolean(typingData.get("isTyping"));
        
        return Map.of(
            "type", "TYPING",
            "userId", userId,
            "userName", userName,
            "isTyping", isTyping,
            "conversationId", conversationId
        );
    }
}
