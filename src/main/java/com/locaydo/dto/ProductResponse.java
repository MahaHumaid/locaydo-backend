package com.locaydo.dto;

import com.locaydo.model.Product;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Product.Category category;
    private Product.ProductCondition condition;
    private Product.ProductStatus status;
    private Product.PaymentMethod paymentMethod;
    private String location;
    private List<String> imageUrls;
    private Long sellerId;
    private String sellerName;
    private String sellerContact;
    private String sellerImageUrl;
    private Double sellerRating;
    private Integer sellerTotalRatings;
    private LocalDateTime createdAt;
}
