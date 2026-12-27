package com.blossom.ecommerce.order;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {

	/** Newest first. Loads items and products in the same query instead of one query per order. */
	@EntityGraph(attributePaths = { "items", "items.product" })
	List<Order> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);
}
