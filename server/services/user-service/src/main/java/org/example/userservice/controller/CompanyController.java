package org.example.userservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.userservice.dto.response.ApiResponse;
import org.example.userservice.dto.response.CompanyResponseDTO;
import org.example.userservice.model.Company;
import org.example.userservice.service.CompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor

public class CompanyController {

    private final CompanyService companyService;

    // Get all companies
    @GetMapping
    public ResponseEntity<ApiResponse<List<Company>>> getAllCompanies() {
        List<Company> companies = companyService.findAll();
        return ResponseEntity.ok(ApiResponse.success("Companies retrieved successfully", companies));
    }

    // Get all companies with DTO
    @GetMapping("/dto")
    public ResponseEntity<ApiResponse<List<CompanyResponseDTO>>> getAllCompaniesDto() {
        List<CompanyResponseDTO> companies = companyService.getAllCompaniesDto();
        return ResponseEntity.ok(ApiResponse.success("Companies retrieved successfully", companies));
    }

    // Get company by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Company>> getCompanyById(@PathVariable UUID id) {
        return companyService.findById(id)
                .map(company -> ResponseEntity.ok(ApiResponse.success("Company found", company)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Get company by email
    @GetMapping("/email/{email}")
    public ResponseEntity<ApiResponse<Company>> getCompanyByEmail(@PathVariable String email) {
        return companyService.findByEmail(email)
                .map(company -> ResponseEntity.ok(ApiResponse.success("Company found", company)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Search companies by name
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Company>>> searchCompaniesByName(@RequestParam String name) {
        List<Company> companies = companyService.findByName(name);
        return ResponseEntity.ok(ApiResponse.success("Companies found", companies));
    }

    // Create company with optional logo
    @PostMapping(consumes = {"multipart/form-data"})
    public ResponseEntity<ApiResponse<Company>> createCompany(
            @RequestPart("company") @Valid Company company,
            @RequestPart(value = "logo", required = false) MultipartFile logo) {
        try {
            Company savedCompany = companyService.createCompany(company, logo);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Company created successfully", savedCompany));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload logo: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Update company
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Company>> updateCompany(@PathVariable UUID id, @Valid @RequestBody Company companyDetails) {
        Company updatedCompany = companyService.updateCompany(id, companyDetails);
        return ResponseEntity.ok(ApiResponse.success("Company updated successfully", updatedCompany));
    }

    // Delete company
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCompany(@PathVariable UUID id) {
        companyService.deleteCompany(id);
        return ResponseEntity.ok(ApiResponse.success("Company deleted successfully", null));
    }

    // Check if email exists
    @GetMapping("/exists/email/{email}")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailExists(@PathVariable String email) {
        boolean exists = companyService.existsByEmail(email);
        return ResponseEntity.ok(ApiResponse.success("Email check completed", exists));
    }

    // Get company statistics
    @GetMapping("/stats/count")
    public ResponseEntity<ApiResponse<Long>> getCompanyCount() {
        long count = companyService.countCompanies();
        return ResponseEntity.ok(ApiResponse.success("Company count retrieved", count));
    }

    // Upload company logo
    @PostMapping("/{id}/logo")
    public ResponseEntity<ApiResponse<Company>> uploadCompanyLogo(
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file) {
        try {
            Company updatedCompany = companyService.uploadCompanyLogo(id, file);
            return ResponseEntity.ok(ApiResponse.success("Logo uploaded successfully", updatedCompany));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload logo: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    // Delete company logo
    @DeleteMapping("/{id}/logo")
    public ResponseEntity<ApiResponse<Company>> deleteCompanyLogo(@PathVariable UUID id) {
        Company updatedCompany = companyService.deleteCompanyLogo(id);
        return ResponseEntity.ok(ApiResponse.success("Logo deleted successfully", updatedCompany));
    }
}
