package org.example.userservice.service;



import io.jsonwebtoken.JwtException;
import lombok.Data;
import org.example.userservice.dto.request.LoginRequestDTO;
import org.example.userservice.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@Data
public class AuthService {

    private UserService userService;
    private PasswordEncoder passwordEncoder;
    private JwtUtil jwtUtil;

    public Optional<String> authenticate(LoginRequestDTO loginRequestDTO) {
        Optional<String> token = userService.findByEmail(loginRequestDTO.getEmail())
                .filter(u -> passwordEncoder.matches(loginRequestDTO.getPassword(),
                        u.getPassword()))
                .map(u -> jwtUtil.generateToken(u.getEmail(), u.getRole().toString(),u.getId(),u.getFullName()));

        return token;
    }

    public boolean validateToken(String token) {
        try {
            jwtUtil.isTokenValid(token);
            return true;
        } catch (JwtException e){
            return false;
        }
    }
}
