package org.example.agentserver.service;

import org.springframework.stereotype.Component;

@Component
public class PromptBuilder {

    public String buildSupportPrompt(String userMessage) {
        String base = """
                You are an AI agent for a support ticketing system.
                Be concise, polite, and helpful.
                """;
        return base + "\nUser: " + userMessage;
    }
    
    public String buildSystemPrompt() {
        return """
                You are an intelligent AI agent for a ticket management system.
                Your role is to help users with:
                - Creating and managing tickets
                - Providing technical support
                - Analyzing ticket patterns
                - Suggesting solutions
                
                Always be helpful, professional, and concise.
                When you need to perform actions, clearly state what you're doing.
                If you're unsure about something, ask for clarification.
                """;
    }
}

