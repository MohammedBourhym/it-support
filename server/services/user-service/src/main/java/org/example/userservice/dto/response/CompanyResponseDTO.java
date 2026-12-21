package org.example.userservice.dto.response;


import lombok.Data;

@Data
public class CompanyResponseDTO {

    private String name;


    private String email;

    private String phone;
    private String location;
    private String description;
    private String website;
    private String logo;

    private String createdAt;
    private String updatedAt;


}
