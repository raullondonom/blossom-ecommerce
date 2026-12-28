package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import org.hibernate.validator.constraints.URL;

/** The link is optional here because an update without it keeps the current one. */
public record DigitalProductRequest(
		@NotBlank @Size(max = 150) String name,
		@Size(max = 2000) String description,
		@NotNull @Positive @DecimalMax("99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal price,
		@NotNull Category category,
		@Size(max = 500) @URL(regexp = "^https?://.*") String downloadUrl) implements ProductRequest {
}
