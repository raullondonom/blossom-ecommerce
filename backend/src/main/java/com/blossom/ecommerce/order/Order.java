package com.blossom.ecommerce.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import com.blossom.ecommerce.product.Product;
import com.blossom.ecommerce.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** Purchase made by a user. The table is "orders" because "order" is a reserved word in SQL. */
@Entity
@Table(name = "orders")
public class Order {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Column(nullable = false)
	private Instant createdAt;

	@Column(nullable = false, precision = 14, scale = 2)
	private BigDecimal total = BigDecimal.ZERO;

	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("id")
	private List<OrderItem> items = new ArrayList<>();

	/** Required by JPA. */
	protected Order() {
	}

	public Order(User user) {
		this.user = user;
		// The database keeps fewer decimals than the clock; both responses must show the same date.
		this.createdAt = Instant.now().truncatedTo(ChronoUnit.MILLIS);
	}

	/** Adds a product at its current price and updates the total. */
	public void addItem(Product product, int quantity) {
		OrderItem item = new OrderItem(this, product, quantity);
		items.add(item);
		total = total.add(item.getSubtotal());
	}

	public Long getId() {
		return id;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public BigDecimal getTotal() {
		return total;
	}

	public List<OrderItem> getItems() {
		return Collections.unmodifiableList(items);
	}
}
