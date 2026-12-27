package com.blossom.ecommerce.order;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Products to buy. Prices, total and user are never taken from the client. */
public record OrderRequest(@NotEmpty @Size(max = 50) List<@NotNull @Valid OrderItemRequest> items) {
}
