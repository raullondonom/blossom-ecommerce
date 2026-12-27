package com.blossom.ecommerce.order;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.blossom.ecommerce.product.Product;
import com.blossom.ecommerce.product.ProductRepository;
import com.blossom.ecommerce.user.User;
import com.blossom.ecommerce.user.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Order creation and history. */
@Service
@Transactional(readOnly = true)
public class OrderService {

	private final OrderRepository orders;
	private final ProductRepository products;
	private final UserRepository users;

	public OrderService(OrderRepository orders, ProductRepository products, UserRepository users) {
		this.orders = orders;
		this.products = products;
		this.users = users;
	}

	/** Creates an order with the current names and prices, and takes the stock. If any product fails, nothing is saved. */
	@Transactional
	public OrderResponse create(Long userId, OrderRequest request) {
		// A valid token can outlive its account, for example after the database is recreated.
		User user = users.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
		Map<Long, Integer> quantities = mergeQuantities(request.items());
		Map<Long, Product> found = products.findAllForUpdate(quantities.keySet()).stream()
				.collect(Collectors.toMap(Product::getId, Function.identity()));

		Order order = new Order(user);
		quantities.forEach((productId, quantity) -> {
			Product product = found.get(productId);
			if (product == null) {
				throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product %d not found".formatted(productId));
			}
			product.decreaseStock(quantity);
			order.addItem(product, quantity);
		});
		return OrderResponse.from(orders.save(order));
	}

	/** Returns only the orders of this user, newest first. */
	public List<OrderResponse> history(Long userId) {
		return orders.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream().map(OrderResponse::from).toList();
	}

	/** Adds together the repeated products and applies the quantity limit to the sum. */
	private Map<Long, Integer> mergeQuantities(List<OrderItemRequest> items) {
		Map<Long, Integer> quantities = new LinkedHashMap<>();
		items.forEach(item -> quantities.merge(item.productId(), item.quantity(), Integer::sum));
		quantities.forEach((productId, quantity) -> {
			if (quantity > OrderItemRequest.MAX_QUANTITY) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
						"Product %d: at most %d units per order".formatted(productId, OrderItemRequest.MAX_QUANTITY));
			}
		});
		return quantities;
	}
}
