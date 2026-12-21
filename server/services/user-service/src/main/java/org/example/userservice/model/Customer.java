package org.example.userservice.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.example.userservice.enums.Role;

import java.util.UUID;

@Entity
@Table(name = "customers")
@Data
@EqualsAndHashCode(callSuper=false)
public class Customer extends User {

    public Customer() {
        this.setRole(  Role.CUSTOMER);
    }

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "company_id")
    private Company company;

}