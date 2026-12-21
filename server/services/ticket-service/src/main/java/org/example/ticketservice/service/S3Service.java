package org.example.ticketservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;

import java.io.IOException;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    @Value("${aws.s3.region}")
    private String region;

    /**
     * Upload attachment to S3 bucket with public-read ACL
     * @param file MultipartFile to upload
     * @param folder Folder path (e.g., "attachments")
     * @return Public S3 URL
     */
    public String uploadFile(MultipartFile file, String folder) throws IOException {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file");
        }

        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : "";
        
        String key = folder + "/" + UUID.randomUUID() + fileExtension;

        try {
            PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .contentType(file.getContentType())
                    .acl(ObjectCannedACL.PUBLIC_READ)  // Make file publicly readable
                    .build();

            s3Client.putObject(putObjectRequest, 
                RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

            log.info("Successfully uploaded file: {} to bucket: {}", key, bucketName);
            
            // Return the public S3 URL
            String publicUrl = String.format("https://%s.s3.%s.amazonaws.com/%s", 
                bucketName, region, key);
            
            return publicUrl;
        } catch (S3Exception e) {
            log.error("Error uploading file to S3: {}", e.getMessage());
            throw new RuntimeException("Failed to upload file to S3", e);
        }
    }

    /**
     * Delete file from S3 bucket
     * @param fileUrl Full S3 URL or key
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isEmpty()) {
            return;
        }

        try {
            // Extract key from URL if it's a full URL
            String key = fileUrl.contains(".amazonaws.com/") 
                ? fileUrl.substring(fileUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length())
                : fileUrl;
            
            DeleteObjectRequest deleteObjectRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            s3Client.deleteObject(deleteObjectRequest);
            log.info("Successfully deleted file: {} from bucket: {}", key, bucketName);
        } catch (S3Exception e) {
            log.error("Error deleting file from S3: {}", e.getMessage());
            // Don't throw exception, just log - file might already be deleted
        }
    }

    /**
     * Check if file exists in S3
     * @param fileUrl Full S3 URL or key
     * @return true if file exists
     */
    public boolean fileExists(String fileUrl) {
        if (fileUrl == null || fileUrl.isEmpty()) {
            return false;
        }

        try {
            String key = fileUrl.contains(".amazonaws.com/") 
                ? fileUrl.substring(fileUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length())
                : fileUrl;
            
            HeadObjectRequest headObjectRequest = HeadObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build();

            s3Client.headObject(headObjectRequest);
            return true;
        } catch (NoSuchKeyException e) {
            return false;
        } catch (S3Exception e) {
            log.error("Error checking file existence in S3: {}", e.getMessage());
            return false;
        }
    }
}
