package org.example.agentserver.controller;



import org.example.agentserver.model.ChatRequest;
import org.example.agentserver.model.ChatResponse;
import org.example.agentserver.service.TicketAgentService;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/agent")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AgentController {

    private final TicketAgentService llmService;

    public AgentController(TicketAgentService llmService) {
        this.llmService = llmService;
    }

    @PostMapping("/chat")
    public Flux<ChatResponse> chat(@RequestBody ChatRequest request) {
        String conversationId = request.getConversationId() != null ? request.getConversationId() : "default";
        return llmService.chat(conversationId, request.getMessage());
    }
}
