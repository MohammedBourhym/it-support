package org.example.userservice.mapper;

import org.example.userservice.dto.response.CompanyResponseDTO;
import org.example.userservice.model.Company;

public class CompanyMapper {
    public static CompanyResponseDTO toDto(Company company) {
        CompanyResponseDTO dto = new CompanyResponseDTO();
        dto.setName(company.getName());
        dto.setEmail(company.getEmail());
        dto.setPhone(company.getPhone());
        dto.setLocation(company.getLocation());
        dto.setDescription(company.getDescription());
        dto.setWebsite(company.getWebsite());
        dto.setLogo(company.getLogo());
        dto.setCreatedAt(company.getCreatedAt().toString());
        dto.setUpdatedAt(company.getUpdatedAt().toString());

        return dto;
    }

    public static Company toModel(CompanyResponseDTO dto) {
        Company company = new Company();
        company.setName(dto.getName());
        company.setEmail(dto.getEmail());
        company.setPhone(dto.getPhone());
        company.setLocation(dto.getLocation());
        company.setDescription(dto.getDescription());
        company.setWebsite(dto.getWebsite());
        company.setLogo(dto.getLogo());
        // Assuming createdAt and updatedAt are set elsewhere
        return company;
    }
}

