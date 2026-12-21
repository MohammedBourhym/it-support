package org.example.chatservice.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Attachment entity for chat messages.
 * 
 * Storage Strategy:
 * - Files are stored in AWS S3 (bucket: chat-attachments/)
 * - Only the S3 public URL is stored in the database (fileUrl field)
 * - This approach keeps the database lightweight and enables scalable file storage
 * 
 * Example fileUrl: https://bucket-name.s3.region.amazonaws.com/chat-attachments/uuid.ext
 */
@Entity
@Table(name = "attachments")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Attachment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false, length = 500)
    private String fileUrl;  // S3 public URL

    @Column(nullable = false)
    private String fileType;

    private Long fileSize;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "message_id")
    @JsonIgnore // Prevent circular reference in JSON serialization
    private Message message;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime uploadedAt;
}
