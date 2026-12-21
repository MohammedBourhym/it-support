package org.example.userservice.dto.response;

import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper=false)
public class CustomerResponseDTO extends UserResponseDTO {

    private String company;
}
