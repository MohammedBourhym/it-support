package org.example.userservice.mapper;

import org.example.userservice.dto.response.CustomerResponseDTO;
import org.example.userservice.model.Customer;

import java.util.UUID;

public class CustomerMapper {

    public static CustomerResponseDTO toDto(Customer customer) {
        // Convert customer entity to DTO
CustomerResponseDTO customerResponseDTO = new CustomerResponseDTO();
customerResponseDTO.setId(String.valueOf(customer.getId()));
        customerResponseDTO.setFullName(customer.getFullName());
        customerResponseDTO.setEmail(customer.getEmail());
        customerResponseDTO.setPhone(customer.getPhone());
        customerResponseDTO.setCompany(customer.getCompany() != null ? customer.getCompany().getName() : null);
        customerResponseDTO.setAvatar(customer.getAvatar());
        customerResponseDTO.setCreatedAt(customer.getCreatedAt().toString());
        customerResponseDTO.setUpdatedAt(customer.getUpdatedAt().toString());
        customerResponseDTO.setRole(String.valueOf(customer.getRole()));
        customerResponseDTO.setActive(customer.isActive());

        return customerResponseDTO;
    }

    public static Customer toModel(CustomerResponseDTO customerResponseDTO) {
        // Convert DTO back to customer entity
        Customer customer = new Customer();
        customer.setId(UUID.fromString(customerResponseDTO.getId()));
        customer.setFullName(customerResponseDTO.getFullName());
        customer.setEmail(customerResponseDTO.getEmail());
        customer.setPhone(customerResponseDTO.getPhone());
        customer.setAvatar(customerResponseDTO.getAvatar());
        // Assuming company is set separately
        customer.setActive(customerResponseDTO.isActive());

        return customer;
    }
}
