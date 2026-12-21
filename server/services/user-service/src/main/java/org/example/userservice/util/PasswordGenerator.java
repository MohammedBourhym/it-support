package org.example.userservice.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Local dev utility for generating BCrypt hashes.
 * Do not hardcode real passwords.
 */
public class PasswordGenerator {
    public static void main(String[] args) {
        String password = args.length > 0 ? args[0] : null;
        if (password == null || password.isBlank()) {
            System.err.println("Usage: PasswordGenerator <password>");
            System.exit(1);
        }

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hash = encoder.encode(password);
        System.out.println("BCrypt Hash: " + hash);
        System.out.println("Verification: " + encoder.matches(password, hash));
    }
}
