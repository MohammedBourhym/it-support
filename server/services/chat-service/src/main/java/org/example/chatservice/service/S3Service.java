package org.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;

import java.io.IOException;
import java.util.UUID;

/**
 * Service for handling file uploads and management with AWS S3.
 * Manages chat message attachments by storing files in S3 and returning public URLs.
 */
@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    @Value("${aws.s3.region}")
    private String region;

    /**
     * Upload a file to S3 and return the public URL.
     *
     * @param file   The file to upload
     * @param folder The folder path within the bucket (e.g., "chat-attachments")
     * @return The public URL of the uploaded file
     * @throws IOException if file reading fails
     */
    public String uploadFile(MultipartFile file, String folder) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
        String key = folder + "/" + UUID.randomUUID() + extension;

        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .contentType(file.getContentType())
                .acl(ObjectCannedACL.PUBLIC_READ)
                .build();

        s3Client.putObject(putObjectRequest, RequestBody.fromBytes(file.getBytes()));

        return String.format("https://%s.s3.%s.amazonaws.com/%s", bucketName, region, key);
    }

    /**
     * Delete a file from S3 using its URL or key.
     *
     * @param fileUrl The S3 URL or key of the file to delete
     */
    public void deleteFile(String fileUrl) {
        try {
            String key;
            if (fileUrl.startsWith("http")) {
                // Extract key from URL: https://bucket.s3.region.amazonaws.com/key
                key = fileUrl.substring(fileUrl.indexOf(".com/") + 5);
            } else {
                key = fileUrl;
            }

            DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            s3Client.deleteObject(deleteObjectRequest);
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete file from S3: " + fileUrl, e);
        }
    }

    /**
     * Check if a file exists in S3.
     *
     * @param fileUrl The S3 URL or key to check
     * @return true if the file exists, false otherwise
     */
    public boolean fileExists(String fileUrl) {
        try {
            String key;
            if (fileUrl.startsWith("http")) {
                key = fileUrl.substring(fileUrl.indexOf(".com/") + 5);
            } else {
                key = fileUrl;
            }

            HeadObjectRequest headObjectRequest = HeadObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            s3Client.headObject(headObjectRequest);
            return true;
        } catch (NoSuchKeyException e) {
            return false;
        }
    }
}
