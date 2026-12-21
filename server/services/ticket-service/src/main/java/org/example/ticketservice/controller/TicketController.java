package org.example.ticketservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.ticketservice.dto.TicketDTO;
import org.example.ticketservice.enums.TicketStatus;
import org.example.ticketservice.mapper.TicketMapper;
import org.example.ticketservice.model.Ticket;
import org.example.ticketservice.service.S3Service;
import org.example.ticketservice.service.TicketService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequestMapping("/api/v1/tickets")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TicketController {
    private final TicketService ticketService;
    private final S3Service s3Service;

    @GetMapping
    public List<TicketDTO> getTickets() {
        return ticketService.findAll().stream().map(TicketMapper::toDTO)
                .toList();
    }

    @GetMapping("/customer/{customerId}")
    public List<TicketDTO> getTicketsByCustomerId(@PathVariable UUID customerId) {
        return ticketService.findByCustomerId(customerId).stream()
                .map(TicketMapper::toDTO)
                .toList();
    }

    @GetMapping("/{id}")
    public TicketDTO getTicketById(@PathVariable UUID id) {
        return ticketService.findById(id)
                .map(TicketMapper::toDTO)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
    }

    @GetMapping("/agent/{agentId}")
    public List<TicketDTO> getAgentTickets(@PathVariable UUID agentId) {
        return ticketService.findByAgentId(agentId).stream()
                .map(TicketMapper::toDTO)
                .toList();
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> createTicket(
            @RequestPart("ticket") TicketDTO ticketDTO,
            @RequestPart(value = "attachments", required = false) MultipartFile[] attachments) {
        try {
            Ticket ticket = TicketMapper.toEntity(ticketDTO);
            
            // Upload attachments to S3 if provided
            List<String> attachmentUrls = new ArrayList<>();
            if (attachments != null && attachments.length > 0) {
                for (MultipartFile file : attachments) {
                    if (!file.isEmpty()) {
                        String url = s3Service.uploadFile(file, "attachments");
                        attachmentUrls.add(url);
                    }
                }
            }
            
            ticket.setAttachments(attachmentUrls);
            Ticket createdTicket = ticketService.createTicket(ticket);
            return ResponseEntity.status(HttpStatus.CREATED).body(TicketMapper.toDTO(createdTicket));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Failed to create ticket: " + e.getMessage()));
        }
    }

    @PutMapping(value = "/{id}", consumes = "multipart/form-data")
    public ResponseEntity<?> updateTicket(
            @PathVariable UUID id,
            @RequestPart("ticket") TicketDTO ticketDTO,
            @RequestPart(value = "attachments", required = false) MultipartFile[] attachments,
            @RequestParam(value = "keepExistingAttachments", defaultValue = "true") boolean keepExistingAttachments) {
        try {
            Ticket ticket = TicketMapper.toEntity(ticketDTO);
            
            // Get existing ticket
            Ticket existingTicket = ticketService.findById(id)
                    .orElseThrow(() -> new RuntimeException("Ticket not found"));
            
            // Handle attachments
            List<String> finalAttachments = new ArrayList<>();
            
            if (keepExistingAttachments && existingTicket.getAttachments() != null) {
                finalAttachments.addAll(existingTicket.getAttachments());
            } else if (!keepExistingAttachments && existingTicket.getAttachments() != null) {
                // Delete old attachments from S3
                for (String url : existingTicket.getAttachments()) {
                    s3Service.deleteFile(url);
                }
            }
            
            // Upload new attachments if provided
            if (attachments != null && attachments.length > 0) {
                for (MultipartFile file : attachments) {
                    if (!file.isEmpty()) {
                        String url = s3Service.uploadFile(file, "attachments");
                        finalAttachments.add(url);
                    }
                }
            }
            
            ticket.setAttachments(finalAttachments);
            Ticket updatedTicket = ticketService.updateTicket(id, ticket);
            return ResponseEntity.ok(TicketMapper.toDTO(updatedTicket));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Failed to update ticket: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTicket(@PathVariable UUID id) {
        try {
            // Get ticket to access attachments
            Ticket ticket = ticketService.findById(id)
                    .orElseThrow(() -> new RuntimeException("Ticket not found"));
            
            // Delete all attachments from S3
            if (ticket.getAttachments() != null && !ticket.getAttachments().isEmpty()) {
                for (String url : ticket.getAttachments()) {
                    s3Service.deleteFile(url);
                }
            }
            
            // Delete ticket
            ticketService.deleteTicket(id);
            return ResponseEntity.ok(Map.of("message", "Ticket and attachments deleted successfully"));
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete ticket: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}/assign/{agentId}")
    public TicketDTO assignTicketToAgent(@PathVariable UUID id, @PathVariable UUID agentId) {
        return TicketMapper.toDTO(ticketService.addAgentToTicket(id, agentId));
    }

    @PutMapping("/{id}/unassign/{agentId}")
    public TicketDTO unassignTicketFromAgent(@PathVariable UUID id, @PathVariable UUID agentId) {
        return TicketMapper.toDTO(ticketService.removeAgentFromTicket(id, agentId));
    }

    @PutMapping("/{id}/status/")
    public TicketDTO updateTicketStatus(@PathVariable UUID id, @RequestParam TicketStatus newState, @RequestParam String role, @RequestParam UUID userId) {
        return TicketMapper.toDTO(ticketService.updateTicketState(id, newState, userId,role));
    }

    /**
     * Upload attachment for a ticket
     * @param ticketId Ticket ID
     * @param file Attachment file
     * @return Attachment URL
     */
    @PostMapping("/{ticketId}/attachments")
    public ResponseEntity<Map<String, String>> uploadAttachment(
            @PathVariable UUID ticketId,
            @RequestParam("file") MultipartFile file) {
        try {
            // Upload to S3
            String attachmentUrl = s3Service.uploadFile(file, "attachments");
            
            // Add attachment URL to ticket
            Ticket ticket = ticketService.findById(ticketId)
                    .orElseThrow(() -> new RuntimeException("Ticket not found"));
            ticket.getAttachments().add(attachmentUrl);
            ticketService.updateTicket(ticketId, ticket);
            
            Map<String, String> response = new HashMap<>();
            response.put("url", attachmentUrl);
            response.put("message", "Attachment uploaded successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to upload attachment: " + e.getMessage()));
        }
    }

    /**
     * Delete attachment from a ticket
     * @param ticketId Ticket ID
     * @param attachmentUrl Attachment URL to delete
     */
    @DeleteMapping("/{ticketId}/attachments")
    public ResponseEntity<Map<String, String>> deleteAttachment(
            @PathVariable UUID ticketId,
            @RequestParam("url") String attachmentUrl) {
        try {
            // Remove attachment URL from ticket
            Ticket ticket = ticketService.findById(ticketId)
                    .orElseThrow(() -> new RuntimeException("Ticket not found"));
            ticket.getAttachments().remove(attachmentUrl);
            ticketService.updateTicket(ticketId, ticket);
            
            // Delete from S3
            s3Service.deleteFile(attachmentUrl);
            
            return ResponseEntity.ok(Map.of("message", "Attachment deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to delete attachment: " + e.getMessage()));
        }
    }

    /**
     * Get all attachments for a ticket
     * @param ticketId Ticket ID
     * @return List of attachment URLs
     */
    @GetMapping("/{ticketId}/attachments")
    public ResponseEntity<List<String>> getAttachments(@PathVariable UUID ticketId) {
        Ticket ticket = ticketService.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        return ResponseEntity.ok(ticket.getAttachments());
    }
}
