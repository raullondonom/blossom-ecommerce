package com.blossom.ecommerce.product;

import java.util.List;
import java.util.Set;

import org.springframework.dao.DataIntegrityViolationException;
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

	private static final Set<String> SORTABLE_FIELDS = Set.of("id", "name", "price", "category");

	private final ProductRepository products;

	public ProductService(ProductRepository products) {
		this.products = products;
	}

	/** Returns one page of the products that match every criterion. */
	public Page<ProductResponse> search(ProductFilter filter, Pageable page) {
		if (filter.minPrice() != null && filter.maxPrice() != null
				&& filter.minPrice().compareTo(filter.maxPrice()) > 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "minPrice cannot be greater than maxPrice");
		}
		// JPA counts the skipped rows with an int, so a larger offset would fail with a 500.
		if (page.getOffset() > Integer.MAX_VALUE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page number is too large");
		}
		PageRequest sortedPage = PageRequest.of(page.getPageNumber(), page.getPageSize(), stableSort(page.getSort()));
		return products.findAll(ProductSpecifications.matching(filter), sortedPage).map(ProductResponse::from);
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
		Product product = findForUpdate(id);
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

	/** Deletes a product that was never sold. The order history still needs the sold ones. */
	@Transactional
	public void delete(Long id) {
		products.delete(findForUpdate(id));
		try {
			// The foreign key decides, so an order created at the same time is also detected.
			products.flush();
		} catch (DataIntegrityViolationException sold) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Product %d has orders".formatted(id), sold);
		}
	}

	/** Adds the id as the last criterion, so products with equal values never repeat between pages. */
	private Sort stableSort(Sort requested) {
		requested.forEach(order -> {
			if (!SORTABLE_FIELDS.contains(order.getProperty())) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
						"Cannot sort by '%s'".formatted(order.getProperty()));
			}
		});
		return requested.and(Sort.by("id"));
	}

	private Product find(Long id) {
		return products.findById(id).orElseThrow(() -> notFound(id));
	}

	/** Waits for any change in progress on the product, so it always works with the latest data. */
	private Product findForUpdate(Long id) {
		return products.findAllForUpdate(List.of(id)).stream().findFirst().orElseThrow(() -> notFound(id));
	}

	private ResponseStatusException notFound(Long id) {
		return new ResponseStatusException(HttpStatus.NOT_FOUND, "Product %d not found".formatted(id));
	}
}
