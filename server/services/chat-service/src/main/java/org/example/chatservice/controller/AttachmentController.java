package org.example.chatservice.controller;

import lombok.RequiredArgsConstructor;
import org.example.chatservice.model.Attachment;
import org.example.chatservice.repository.AttachmentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attachments")
@CrossOrigin(originPatterns = "*", allowCredentials = "true")
@RequiredArgsConstructor
public class AttachmentController {
    
    private final AttachmentRepository attachmentRepository;
    
    @GetMapping("/message/{messageId}")
    public ResponseEntity<List<Attachment>> getMessageAttachments(@PathVariable Long messageId) {
        List<Attachment> attachments = attachmentRepository.findByMessageIdOrderByUploadedAtAsc(messageId);
        return ResponseEntity.ok(attachments);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Attachment> getAttachment(@PathVariable Long id) {
        return attachmentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
