package com.locaydo.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor
public class RateRequest {
    @NotNull @Min(1) @Max(5) private Integer stars;
}
