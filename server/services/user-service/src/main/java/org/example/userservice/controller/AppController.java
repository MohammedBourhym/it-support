package org.example.userservice.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")

public class AppController {

    // Health check endpoint
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "User Service");
        response.put("version", "1.0.0");
        return ResponseEntity.ok(response);
    }

    // API info endpoint
    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> apiInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("name", "User Service API");
        info.put("version", "1.0.0");
        info.put("description", "Microservice for managing users and companies in ticketing system");
        
        Map<String, String> endpoints = new HashMap<>();
        endpoints.put("users", "/api/v1/users");
        endpoints.put("companies", "/api/v1/companies");
        endpoints.put("health", "/api/v1/health");
        
        info.put("endpoints", endpoints);
        return ResponseEntity.ok(info);
    }
}
