package com.locaydo.dto;

import com.locaydo.model.Product;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor
public class ProductRequest {
    @NotBlank @Size(max=150) private String name;
    @NotBlank                private String description;
    @NotNull @DecimalMin("0.0") private BigDecimal price;
    @NotNull private Product.Category category;
    @NotNull private Product.ProductCondition condition;
    @NotNull private Product.PaymentMethod paymentMethod;
    @NotBlank private String location;
    private List<String> imageUrls;
}
