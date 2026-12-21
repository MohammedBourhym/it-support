package org.example.chatservice.repository;

import org.example.chatservice.model.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    
    // Find attachments by message ID
    List<Attachment> findByMessageIdOrderByUploadedAtAsc(Long messageId);
}
