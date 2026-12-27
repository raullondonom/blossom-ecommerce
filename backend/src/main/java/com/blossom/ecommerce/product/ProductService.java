package com.blossom.ecommerce.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

/** Catalog rules. */
@Service
@Transactional(readOnly = true)
public class ProductService {

	private final ProductRepository products;

	public ProductService(ProductRepository products) {
		this.products = products;
	}

	/** Returns one page of products, ordered by id. */
	public Page<ProductResponse> list(Pageable page) {
		// JPA counts the skipped rows with an int, so a larger offset would fail with a 500.
		if (page.getOffset() > Integer.MAX_VALUE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page number is too large");
		}
		return products.findAll(PageRequest.of(page.getPageNumber(), page.getPageSize(), Sort.by("id")))
				.map(ProductResponse::from);
	}

	public ProductResponse get(Long id) {
		return ProductResponse.from(find(id));
	}

	/** Creates a product of the requested type. A digital product needs its download link. */
	@Transactional
	public ProductResponse create(ProductRequest request) {
		Product product = switch (request) {
			case PhysicalProductRequest physical -> new PhysicalProduct(physical.name().strip(),
					physical.description(), physical.price(), physical.category(), physical.weightKg(),
					physical.stock());
			case DigitalProductRequest digital -> {
				if (!StringUtils.hasText(digital.downloadUrl())) {
					throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Digital products need a downloadUrl");
				}
				yield new DigitalProduct(digital.name().strip(), digital.description(), digital.price(),
						digital.category(), digital.downloadUrl());
			}
		};
		return ProductResponse.from(products.save(product));
	}

	/** Replaces the product data. The type cannot change, and a missing download link keeps the current one. */
	@Transactional
	public ProductResponse update(Long id, ProductRequest request) {
		Product product = find(id);
		if (product instanceof PhysicalProduct physical && request instanceof PhysicalProductRequest data) {
			physical.update(data.name().strip(), data.description(), data.price(), data.category(), data.weightKg(),
					data.stock());
		} else if (product instanceof DigitalProduct digital && request instanceof DigitalProductRequest data) {
			String link = StringUtils.hasText(data.downloadUrl()) ? data.downloadUrl() : digital.getDownloadUrl();
			digital.update(data.name().strip(), data.description(), data.price(), data.category(), link);
		} else {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Product type cannot be changed");
		}
		return ProductResponse.from(product);
	}

	@Transactional
	public void delete(Long id) {
		products.delete(find(id));
	}

	private Product find(Long id) {
		return products.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product %d not found".formatted(id)));
	}
}
