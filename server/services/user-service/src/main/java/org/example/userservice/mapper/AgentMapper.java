package org.example.userservice.mapper;

import org.example.userservice.dto.response.AgentResponseDTO;
import org.example.userservice.model.Agent;

import java.util.UUID;

public class AgentMapper {

    public static AgentResponseDTO toDto(Agent agent) {

        AgentResponseDTO agentDto = new AgentResponseDTO();
        agentDto.setId(String.valueOf(agent.getId()));
        agentDto.setFullName(agent.getFullName());
        agentDto.setEmail(agent.getEmail());
        agentDto.setPhone(agent.getPhone());
        agentDto.setRole(String.valueOf(agent.getRole()));
        return agentDto;
    }

    public static Agent toModel(AgentResponseDTO agentDto) {
        Agent agent = new Agent();
        agent.setId(UUID.fromString((agentDto.getId())));
        agent.setFullName(agentDto.getFullName());
        agent.setEmail(agentDto.getEmail());
        agent.setPhone(agentDto.getPhone());
        // Assuming role is set separately
        return agent;
    }
}
