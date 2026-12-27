package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/** Optional search criteria. The maximum is explicit because Digits overflows with exponents like 1e2147483647. */
public record ProductFilter(
		@Size(max = 150) String name,
		Category category,
		@PositiveOrZero @DecimalMax("99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal minPrice,
		@PositiveOrZero @DecimalMax("99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal maxPrice) {
}
