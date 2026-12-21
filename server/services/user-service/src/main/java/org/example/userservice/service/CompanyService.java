package org.example.userservice.service;

import lombok.RequiredArgsConstructor;

import org.example.userservice.dto.response.CompanyResponseDTO;
import org.example.userservice.exception.CompanyAlreadyExistsException;
import org.example.userservice.exception.CompanyHasCustomersException;
import org.example.userservice.exception.CompanyNotFoundException;
import org.example.userservice.mapper.CompanyMapper;
import org.example.userservice.model.Company;
import org.example.userservice.repository.CompanyRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyService {
    
    private final CompanyRepository companyRepository;
    private final S3Service s3Service;

    // Create company with optional logo
    public Company createCompany(Company company, MultipartFile logo) throws IOException {
        if (companyRepository.existsByEmail(company.getEmail())) {
            throw new CompanyAlreadyExistsException(company.getEmail());
        }
        
        // Upload logo if provided
        if (logo != null && !logo.isEmpty()) {
            String logoUrl = s3Service.uploadFile(logo, "logos");
            company.setLogo(logoUrl);
        }
        
        return companyRepository.save(company);
    }

    // Find methods
    public Optional<Company> findById(UUID id) {
        return companyRepository.findById(id);
    }

    public Optional<Company> findByEmail(String email) {
        return companyRepository.findByEmail(email);
    }

    public List<Company> findAll() {
        return companyRepository.findAll();
    }

    public List<CompanyResponseDTO> getAllCompanies() {
        return companyRepository.findAll().stream().map(CompanyMapper::toDto).collect(Collectors.toList());
    }

    public List<CompanyResponseDTO> getAllCompaniesDto() {
        return companyRepository.findAll().stream().map(CompanyMapper::toDto).collect(Collectors.toList());
    }

    public List<Company> findByName(String name) {
        return companyRepository.findByNameContainingIgnoreCase(name);
    }


    // Update company
    public Company updateCompany(UUID id, Company companyDetails) {
        return companyRepository.findById(id)
                .map(company -> {
                    // Check email uniqueness only if email is being changed
                    if (!company.getEmail().equals(companyDetails.getEmail()) && 
                        companyRepository.existsByEmail(companyDetails.getEmail())) {
                        throw new CompanyAlreadyExistsException(companyDetails.getEmail());
                    }
                    
                    company.setName(companyDetails.getName());
                    company.setEmail(companyDetails.getEmail());
                    company.setPhone(companyDetails.getPhone());
                    company.setLocation(companyDetails.getLocation());
                    company.setDescription(companyDetails.getDescription());
                    company.setWebsite(companyDetails.getWebsite());
                    
                    // Only update logo if a new one is provided
                    if (companyDetails.getLogo() != null && !companyDetails.getLogo().isEmpty()) {
                        company.setLogo(companyDetails.getLogo());
                    }
                    
                    return companyRepository.save(company);
                })
                .orElseThrow(() -> new CompanyNotFoundException(id));
    }

    /**
     * Upload or update company logo
     */
    public Company uploadCompanyLogo(UUID companyId, MultipartFile logoFile) throws IOException {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new CompanyNotFoundException(companyId));

        // Validate file
        if (!s3Service.isValidImageFile(logoFile)) {
            throw new IllegalArgumentException("Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed");
        }
        
        if (!s3Service.isValidFileSize(logoFile)) {
            throw new IllegalArgumentException("File size exceeds 5MB limit");
        }

        // Upload new logo and delete old one if exists
        String logoUrl = s3Service.replaceFile(company.getLogo(), logoFile, "logos");
        company.setLogo(logoUrl);
        
        return companyRepository.save(company);
    }

    /**
     * Delete company logo
     */
    public Company deleteCompanyLogo(UUID companyId) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new CompanyNotFoundException(companyId));

        if (company.getLogo() != null && !company.getLogo().isEmpty()) {
            s3Service.deleteFile(company.getLogo());
            company.setLogo(null);
            return companyRepository.save(company);
        }
        
        return company;
    }

    // Delete company
    public void deleteCompany(UUID id) {
        if (!companyRepository.existsById(id)) {
            throw new CompanyNotFoundException(id);
        }
        
        try {
            // Delete company logo from S3 before deleting company
            Company company = companyRepository.findById(id).orElseThrow();
            if (company.getLogo() != null && !company.getLogo().isEmpty()) {
                s3Service.deleteFile(company.getLogo());
            }
            
            companyRepository.deleteById(id);
        } catch (DataIntegrityViolationException ex) {
            throw new CompanyHasCustomersException(id);
        }
    }

    // Business logic methods
    public boolean existsByEmail(String email) {
        return companyRepository.existsByEmail(email);
    }

    public long countCompanies() {
        return companyRepository.count();
    }
}
