package org.example.ticketservice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.example.ticketservice.enums.ImpactScope;
import org.example.ticketservice.enums.TicketPriority;
import org.example.ticketservice.enums.TicketStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Ticket entity representing customer support tickets
 * 
 * Attachments are stored in AWS S3 and only the public S3 URLs are persisted in the database.
 * Upload/delete operations are handled via S3Service.
 */
@Entity
@Table(name = "tickets")
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    @Column(nullable = false, length = 200)
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    @Column(nullable = false, length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private TicketStatus status = TicketStatus.OPEN;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TicketPriority priority = TicketPriority.LOW;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ImpactScope impact = ImpactScope.INDIVIDUAL;

    // Customer who created the ticket
    @NotNull(message = "Customer ID is required")
    @Column(name = "customer_id", nullable = false)
    private UUID customerId;



    // Admin who last updated the ticket
    @Column(name = "last_updated_by")
    private UUID lastUpdatedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    // When the ticket was resolved
    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    // When the ticket was closed
    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    // Agent assigned to the ticket
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "ticket_agents", joinColumns = @JoinColumn(name = "ticket_id"))
    @Column(name = "agent_uuid")
    @Builder.Default
    private List<UUID> assignedTo = new ArrayList<>();


    // S3 attachment URLs (public S3 URLs generated from bucket + region + key)
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "ticket_attachments", joinColumns = @JoinColumn(name = "ticket_id"))
    @Column(name = "attachment_url", length = 500)
    @Builder.Default
    private List<String> attachments = new ArrayList<>();



    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        
        // Set default status if not provided
        if (status == null) {
            status = TicketStatus.OPEN;
        }
        
        // Set default priority if not provided
        if (priority == null) {
            priority = TicketPriority.LOW;
        }
        
        // Set default impact if not provided
        if (impact == null) {
            impact = ImpactScope.INDIVIDUAL;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        
        // Auto-set resolved/closed timestamps
        if (status == TicketStatus.RESOLVED && resolvedAt == null) {
            resolvedAt = LocalDateTime.now();
        }
        
        if (status == TicketStatus.CLOSED && closedAt == null) {
            closedAt = LocalDateTime.now();
        }
    }



}

