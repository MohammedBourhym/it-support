package org.example.agentserver.config;

import org.example.agentserver.service.TicketTools;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.messages.Message;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

@Configuration
public class GeminiConfig {

    @Bean
    public ChatClient chatClient(ChatClient.Builder builder, TicketTools ticketTools) {
        return builder
                .defaultTools(ticketTools)
                .build();
    }

    @Bean
    public ChatMemory chatMemory() {
        return new ChatMemory() {
            private final ConcurrentHashMap<String, List<Message>> store = new ConcurrentHashMap<>();

            @Override
            public void add(String conversationId, List<Message> messages) {
                store.put(conversationId, new ArrayList<>(messages));
            }

            @Override
            public List<Message> get(String conversationId) {
                return store.getOrDefault(conversationId, new ArrayList<>());
            }

            @Override
            public void clear(String conversationId) {
                store.remove(conversationId);
            }
        };
    }
}