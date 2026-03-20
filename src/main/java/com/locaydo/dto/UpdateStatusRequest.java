package com.locaydo.dto;

import com.locaydo.model.Product;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class UpdateStatusRequest {
    private Product.ProductStatus status;
}
