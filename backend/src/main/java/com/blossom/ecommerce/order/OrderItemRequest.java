package com.blossom.ecommerce.order;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record OrderItemRequest(@NotNull Long productId, @NotNull @Min(1) @Max(MAX_QUANTITY) Integer quantity) {

	static final int MAX_QUANTITY = 99;
}
