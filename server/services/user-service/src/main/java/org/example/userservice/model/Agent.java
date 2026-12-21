package org.example.userservice.model;


import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Data;
import org.example.userservice.enums.Role;

@Entity
@Table(name = "agents")
public class Agent extends User {
    public Agent() {
        this.setRole(Role.AGENT);
    }
}
