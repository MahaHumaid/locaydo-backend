package com.locaydo.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class SellerRequest {
    @NotBlank private String fullName;
    @NotBlank private String contactNumber;
    private String profileImageUrl;
}
