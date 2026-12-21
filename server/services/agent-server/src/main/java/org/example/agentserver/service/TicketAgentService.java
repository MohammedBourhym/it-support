package org.example.agentserver.service;

import org.example.agentserver.model.ChatResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.client.advisor.SimpleLoggerAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

@Service
public class TicketAgentService {

    private final ChatClient chatClient;
    private final ChatMemory chatMemory;

    public TicketAgentService(ChatClient chatClient, ChatMemory chatMemory) {
        this.chatClient = chatClient;
        this.chatMemory = chatMemory;
    }

    public Flux<ChatResponse> chat(String conversationId, String message) {
        return chatClient.prompt()
                .advisors(new SimpleLoggerAdvisor())
                .advisors(MessageChatMemoryAdvisor.builder(chatMemory).conversationId(conversationId).build())
                .user(message)
                .stream()
                .content()
                .map(content -> {
                    ChatResponse response = new ChatResponse();
                    response.setContent(content);
                    return response;
                });
    }
}