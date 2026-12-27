package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/** Product that is shipped and has limited stock. Its columns are nullable because digital products share the table. */
@Entity
@DiscriminatorValue("PHYSICAL")
public class PhysicalProduct extends Product {

	@Column(precision = 8, scale = 3)
	private BigDecimal weightKg;

	private Integer stock;

	/** Required by JPA. */
	protected PhysicalProduct() {
	}

	public PhysicalProduct(String name, String description, BigDecimal price, Category category,
			BigDecimal weightKg, Integer stock) {
		super(name, description, price, category);
		this.weightKg = weightKg;
		this.stock = stock;
	}

	public void update(String name, String description, BigDecimal price, Category category,
			BigDecimal weightKg, Integer stock) {
		updateDetails(name, description, price, category);
		this.weightKg = weightKg;
		this.stock = stock;
	}

	@Override
	public ProductType getType() {
		return ProductType.PHYSICAL;
	}

	public BigDecimal getWeightKg() {
		return weightKg;
	}

	public Integer getStock() {
		return stock;
	}
}
