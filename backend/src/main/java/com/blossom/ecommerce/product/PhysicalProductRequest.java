package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** The maximums are explicit for the same reason as in {@link ProductFilter}. */
public record PhysicalProductRequest(
		@NotBlank @Size(max = 150) String name,
		@Size(max = 2000) String description,
		@NotNull @Positive @DecimalMax("99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal price,
		@NotNull Category category,
		@NotNull @Positive @DecimalMax("99999.999") @Digits(integer = 5, fraction = 3) BigDecimal weightKg,
		@NotNull @PositiveOrZero Integer stock) implements ProductRequest {
}
