package org.example.userservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.userservice.dto.request.AdminCreateRequest;
import org.example.userservice.dto.request.AdminUpdateRequest;
import org.example.userservice.dto.request.AgentCreateRequest;
import org.example.userservice.dto.request.AgentUpdateRequest;
import org.example.userservice.dto.request.CustomerCreateRequest;
import org.example.userservice.dto.request.CustomerUpdateRequest;
import org.example.userservice.dto.response.AgentResponseDTO;
import org.example.userservice.dto.response.ApiResponse;
import org.example.userservice.dto.response.CustomerResponseDTO;
import org.example.userservice.model.Admin;
import org.example.userservice.model.Agent;
import org.example.userservice.model.Customer;
import org.example.userservice.model.User;
import org.example.userservice.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor

public class UserController {

    private final UserService userService;

    // Get all users
    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        List<User> users = userService.findAll();
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    // Get user by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable UUID id) {
        return userService.findById(id)
                .map(user -> ResponseEntity.ok(ApiResponse.success("User found", user)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Get user by email
    @GetMapping("/email/{email}")
    public ResponseEntity<ApiResponse<User>> getUserByEmail(@PathVariable String email) {
        return userService.findByEmail(email)
                .map(user -> ResponseEntity.ok(ApiResponse.success("User found", user)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Get users by role - Exception handling is now in GlobalExceptionHandler
    @GetMapping("/role/{role}")
    public ResponseEntity<ApiResponse<List<User>>> getUsersByRole(@PathVariable String role) {
        List<User> users = userService.findByRoleString(role);
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    // Get all customers (DTO)
    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<CustomerResponseDTO>>> getAllCustomers() {
        List<CustomerResponseDTO> customers = userService.getAllCustomers();
        return ResponseEntity.ok(ApiResponse.success("Customers retrieved successfully", customers));
    }

    // Get all active customers (DTO)
    @GetMapping("/customers/active")
    public ResponseEntity<ApiResponse<List<CustomerResponseDTO>>> getAllActiveCustomers() {
        List<CustomerResponseDTO> customers = userService.getAllActiveCustomers();
        return ResponseEntity.ok(ApiResponse.success("Active customers retrieved successfully", customers));
    }

    // Get customers by company
    @GetMapping("/customers/company/{companyId}")
    public ResponseEntity<ApiResponse<List<CustomerResponseDTO>>> getCustomersByCompany(@PathVariable UUID companyId) {
        List<CustomerResponseDTO> customers = userService.getCustomersByCompany(companyId);
        return ResponseEntity.ok(ApiResponse.success("Customers by company retrieved successfully", customers));
    }

    // Get all agents (DTO)
    @GetMapping("/agents")
    public ResponseEntity<ApiResponse<List<AgentResponseDTO>>> getAllAgents() {
        List<AgentResponseDTO> agents = userService.getAllAgents();
        return ResponseEntity.ok(ApiResponse.success("Agents retrieved successfully", agents));
    }

    // Create admin with optional avatar
    @PostMapping(value = "/admin", consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse<Admin>> createAdmin(
            @RequestPart("admin") @Valid AdminCreateRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        try {
            Admin savedAdmin = userService.createAdmin(request, avatar);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Admin created successfully", savedAdmin));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload avatar: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Update admin
    @PutMapping("/admin/{id}")
    public ResponseEntity<ApiResponse<Admin>> updateAdmin(@PathVariable UUID id,
            @Valid @RequestBody AdminCreateRequest request) {
        Admin updatedAdmin = userService.updateAdmin(id, request);
        return ResponseEntity.ok(ApiResponse.success("Admin updated successfully", updatedAdmin));
    }

    // Create agent with optional avatar
    @PostMapping(value = "/agent", consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse<Agent>> createAgent(
            @RequestPart("agent") @Valid AgentCreateRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        try {
            Agent savedAgent = userService.createAgent(request, avatar);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Agent created successfully", savedAgent));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload avatar: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Update agent
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Agent>> updateUser(@PathVariable UUID id,
            @Valid @RequestBody AgentCreateRequest request) {
        Agent updatedAgent = userService.updateAgent(id, request);
        return ResponseEntity.ok(ApiResponse.success("Agent updated successfully", updatedAgent));
    }

    // Create customer with optional avatar
    @PostMapping(value = "/customer", consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse<Customer>> createCustomer(
            @RequestPart("customer") @Valid CustomerCreateRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar) {
        try {
            Customer savedCustomer = userService.createCustomer(request, avatar);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Customer created successfully", savedCustomer));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload avatar: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Update customer
    @PutMapping("/customer/{id}")
    public ResponseEntity<ApiResponse<Customer>> updateCustomer(@PathVariable UUID id,
            @Valid @RequestBody CustomerCreateRequest request) {
        Customer updatedCustomer = userService.updateCustomer(id, request);
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", updatedCustomer));
    }

    // Partial update endpoints (PATCH - only update provided fields)
    @PatchMapping("/admin/{id}")
    public ResponseEntity<ApiResponse<Admin>> updateAdminPartial(@PathVariable UUID id,
            @Valid @RequestBody AdminUpdateRequest request) {
        Admin updatedAdmin = userService.updateAdminPartial(id, request);
        return ResponseEntity.ok(ApiResponse.success("Admin updated successfully", updatedAdmin));
    }

    @PatchMapping("/agent/{id}")
    public ResponseEntity<ApiResponse<Agent>> updateAgentPartial(@PathVariable UUID id,
            @Valid @RequestBody AgentUpdateRequest request) {
        Agent updatedAgent = userService.updateAgentPartial(id, request);
        return ResponseEntity.ok(ApiResponse.success("Agent updated successfully", updatedAgent));
    }


    @PatchMapping("/customer/{id}")
    public ResponseEntity<ApiResponse<Customer>> updateCustomerPartial(@PathVariable UUID id,
            @Valid @RequestBody CustomerUpdateRequest request) {
        Customer updatedCustomer = userService.updateCustomerPartial(id, request);
        return ResponseEntity.ok(ApiResponse.success("Customer updated successfully", updatedCustomer));
    }

    // Delete admin
    @DeleteMapping("/admin/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAdmin(@PathVariable UUID id) {
        userService.deleteAdmin(id);
        return ResponseEntity.ok(ApiResponse.success("Admin deleted successfully", null));
    }

    // Delete agent
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable UUID id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("Agent deleted successfully", null));
    }

    // Delete customer
    @DeleteMapping("/customer/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable UUID id) {
        userService.deleteCustomer(id);
        return ResponseEntity.ok(ApiResponse.success("Customer deleted successfully", null));
    }

    // Check if email exists
    @GetMapping("/exists/email/{email}")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailExists(@PathVariable String email) {
        boolean exists = userService.existsByEmail(email);
        return ResponseEntity.ok(ApiResponse.success("Email check completed", exists));
    }

    // Get statistics
    @GetMapping("/stats/count")
    public ResponseEntity<ApiResponse<Long>> getUserCount() {
        long count = userService.countUsers();
        return ResponseEntity.ok(ApiResponse.success("User count retrieved", count));
    }

    @GetMapping("/stats/active-count")
    public ResponseEntity<ApiResponse<Long>> getActiveUserCount() {
        long count = userService.countActiveUsers();
        return ResponseEntity.ok(ApiResponse.success("Active user count retrieved", count));
    }

    // Upload user avatar
    @PostMapping("/{id}/avatar")
    public ResponseEntity<ApiResponse<User>> uploadUserAvatar(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) {
        try {
            User updatedUser = userService.uploadUserAvatar(id, file);
            return ResponseEntity.ok(ApiResponse.success("Avatar uploaded successfully", updatedUser));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload avatar: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Delete user avatar
    @DeleteMapping("/{id}/avatar")
    public ResponseEntity<ApiResponse<User>> deleteUserAvatar(@PathVariable UUID id) {
        User updatedUser = userService.deleteUserAvatar(id);
        return ResponseEntity.ok(ApiResponse.success("Avatar deleted successfully", updatedUser));
    }
}
