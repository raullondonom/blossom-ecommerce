package com.blossom.ecommerce.product;

import java.math.BigDecimal;

/** Public view of a product. It leaves out the download link, which only buyers receive. */
public record ProductResponse(Long id, ProductType type, String name, String description, BigDecimal price,
		Category category, BigDecimal weightKg, Integer stock) {

	/** Weight and stock are null for digital products. */
	static ProductResponse from(Product product) {
		PhysicalProduct physical = product instanceof PhysicalProduct found ? found : null;
		return new ProductResponse(product.getId(), product.getType(), product.getName(), product.getDescription(),
				product.getPrice(), product.getCategory(),
				physical == null ? null : physical.getWeightKg(),
				physical == null ? null : physical.getStock());
	}
}
