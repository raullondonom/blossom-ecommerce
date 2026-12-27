package com.blossom.ecommerce.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Order as its buyer sees it. It is the only response that includes download links. */
public record OrderResponse(Long id, Instant createdAt, BigDecimal total, List<OrderItemResponse> items) {

	static OrderResponse from(Order order) {
		return new OrderResponse(order.getId(), order.getCreatedAt(), order.getTotal(),
				order.getItems().stream().map(OrderItemResponse::from).toList());
	}
}
