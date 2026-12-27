package com.blossom.ecommerce.order;

import java.math.BigDecimal;

import com.blossom.ecommerce.product.DigitalProduct;

public record OrderItemResponse(Long productId, String productName, int quantity, BigDecimal unitPrice,
		BigDecimal subtotal, String downloadUrl) {

	/** The download link is null for physical products. */
	static OrderItemResponse from(OrderItem item) {
		String downloadUrl = item.getProduct() instanceof DigitalProduct digital ? digital.getDownloadUrl() : null;
		return new OrderItemResponse(item.getProduct().getId(), item.getProductName(), item.getQuantity(),
				item.getUnitPrice(), item.getSubtotal(), downloadUrl);
	}
}
