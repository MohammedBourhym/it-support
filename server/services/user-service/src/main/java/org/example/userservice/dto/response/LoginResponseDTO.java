package org.example.userservice.dto.response;


import lombok.AllArgsConstructor;

@AllArgsConstructor
public class LoginResponseDTO {
    private final String  token;

    String getToken() {
        return token;
    }
}
