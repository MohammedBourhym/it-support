package org.example.agentserver.service;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

@Service
public class TicketTools {

    @Tool(description = "Create a support ticket for the given issue description")
    public String createTicket(
            @ToolParam(description = "The description of the issue to create a ticket for") String issueDescription) {
        // Stubbed implementation - replace with actual DB/Service call
        return "TICKET-" + System.currentTimeMillis() + " created for: " + issueDescription;
    }
}