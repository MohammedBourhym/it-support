package org.example.agentserver.controller;

import lombok.RequiredArgsConstructor;
import org.example.agentserver.service.TicketAgentService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final TicketAgentService ticketAgentService;

    @PostMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> chat(@RequestBody ChatRequest request) {
        return ticketAgentService.chat(request.conversationId(), request.message())
                .map(response -> response.getContent());
    }

    public record ChatRequest(String conversationId, String message) {}
}
