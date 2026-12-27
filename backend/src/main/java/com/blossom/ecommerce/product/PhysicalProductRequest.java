package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record PhysicalProductRequest(
		@NotBlank @Size(max = 150) String name,
		@Size(max = 2000) String description,
		@NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal price,
		@NotNull Category category,
		@NotNull @Positive @Digits(integer = 5, fraction = 3) BigDecimal weightKg,
		@NotNull @PositiveOrZero Integer stock) implements ProductRequest {
}
