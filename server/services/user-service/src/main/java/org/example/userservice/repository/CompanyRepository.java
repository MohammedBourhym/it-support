package org.example.userservice.repository;

import org.example.userservice.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {
    
    Optional<Company> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    List<Company> findByNameContainingIgnoreCase(String name);
    
    Optional<Company> findByName(String name);
}
