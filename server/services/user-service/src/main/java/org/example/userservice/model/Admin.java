package org.example.userservice.model;


import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import org.example.userservice.enums.Role;

@Entity
@Table(name = "admins")
public class Admin extends User{

    public Admin() {
        this.setRole( Role.ADMIN);
    }
}
