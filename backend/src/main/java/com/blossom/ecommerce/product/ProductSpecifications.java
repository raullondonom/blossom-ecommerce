package com.blossom.ecommerce.product;

import java.util.Locale;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/** Builds the search query with only the criteria that were sent. */
final class ProductSpecifications {

	private static final char ESCAPE = '\\';

	private ProductSpecifications() {
	}

	/** Combines the criteria with AND. Without criteria it matches every product. */
	static Specification<Product> matching(ProductFilter filter) {
		Specification<Product> result = Specification.unrestricted();
		if (StringUtils.hasText(filter.name())) {
			String pattern = containing(filter.name());
			result = result.and((product, query, cb) -> cb.like(cb.lower(product.get("name")), pattern, ESCAPE));
		}
		if (filter.category() != null) {
			result = result.and((product, query, cb) -> cb.equal(product.get("category"), filter.category()));
		}
		if (filter.minPrice() != null) {
			result = result.and((product, query, cb) -> cb.ge(product.get("price"), filter.minPrice()));
		}
		if (filter.maxPrice() != null) {
			result = result.and((product, query, cb) -> cb.le(product.get("price"), filter.maxPrice()));
		}
		return result;
	}

	/** Escapes the LIKE wildcards, so searching "50%" finds that text and not everything. */
	private static String containing(String text) {
		String escaped = text.strip().toLowerCase(Locale.ROOT)
				.replace("\\", "\\\\")
				.replace("%", "\\%")
				.replace("_", "\\_");
		return "%" + escaped + "%";
	}
}
