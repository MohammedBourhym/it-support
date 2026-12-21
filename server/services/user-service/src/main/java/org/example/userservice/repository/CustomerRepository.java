package org.example.userservice.repository;

import org.example.userservice.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, UUID> {
    
    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.company WHERE c.active = true")
    List<Customer> findAllActiveCustomersWithCompany();
    
    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.company")
    List<Customer> findAllCustomersWithCompany();
    
    @Query("SELECT c FROM Customer c LEFT JOIN FETCH c.company WHERE c.company.id = :companyId")
    List<Customer> findByCompanyIdWithCompany(UUID companyId);
}
