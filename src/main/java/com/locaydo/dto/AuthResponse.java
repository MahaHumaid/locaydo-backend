package com.locaydo.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private Long userId;
    private String username;
    private String email;
    private boolean hasSellerProfile;
    private Long sellerId;
}
