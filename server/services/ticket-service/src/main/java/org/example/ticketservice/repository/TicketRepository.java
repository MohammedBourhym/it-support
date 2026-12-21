package org.example.ticketservice.repository;

import org.example.ticketservice.enums.TicketStatus;
import org.example.ticketservice.enums.TicketPriority;
import org.example.ticketservice.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, UUID> {
    
    // Original methods now with EAGER fetch (thanks to entity configuration)
    List<Ticket> findByCustomerId(UUID customerId);
    List<Ticket> findByStatus(TicketStatus status);
    List<Ticket> findByPriority(TicketPriority priority);
    
    // Count methods
    long countByStatus(TicketStatus status);
    long countByCustomerId(UUID customerId);
    
    // Custom queries for multiple agent assignment with related data
    @Query("SELECT t FROM Ticket t WHERE t.status = :status AND t.priority = :priority")
    List<Ticket> findByStatusAndPriority(@Param("status") TicketStatus status, 
                                        @Param("priority") TicketPriority priority);
    
    @Query("SELECT t FROM Ticket t WHERE t.customerId = :customerId AND t.status = :status")
    List<Ticket> findByCustomerAndStatus(@Param("customerId") UUID customerId, 
                                        @Param("status") TicketStatus status);
    
    // Find tickets created between dates
    @Query("SELECT t FROM Ticket t WHERE t.createdAt BETWEEN :startDate AND :endDate")
    List<Ticket> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, 
                                       @Param("endDate") LocalDateTime endDate);
    
    // Find tickets by status and customer
    @Query("SELECT t FROM Ticket t WHERE t.customerId = :customerId AND t.status IN :statuses")
    List<Ticket> findByCustomerAndStatuses(@Param("customerId") UUID customerId, 
                                          @Param("statuses") List<TicketStatus> statuses);
    
    // Test method to verify attachments are included
    @Query("SELECT t FROM Ticket t WHERE SIZE(t.attachments) > 0")
    List<Ticket> findTicketsWithAttachments();
}
