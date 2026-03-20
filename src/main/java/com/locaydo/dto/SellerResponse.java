package com.locaydo.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class SellerResponse {
    private Long id;
    private String fullName;
    private String contactNumber;
    private String profileImageUrl;
    private Double averageRating;
    private Integer totalRatings;
    private Long userId;
    private String username;
    private Integer totalProducts;
    private Integer availableProducts;
}
