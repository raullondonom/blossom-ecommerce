package com.blossom.ecommerce.product;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/** Product delivered as a download, without stock limit. */
@Entity
@DiscriminatorValue("DIGITAL")
public class DigitalProduct extends Product {

	@Column(length = 500)
	private String downloadUrl;

	/** Required by JPA. */
	protected DigitalProduct() {
	}

	public DigitalProduct(String name, String description, BigDecimal price, Category category, String downloadUrl) {
		super(name, description, price, category);
		this.downloadUrl = downloadUrl;
	}

	public void update(String name, String description, BigDecimal price, Category category, String downloadUrl) {
		updateDetails(name, description, price, category);
		this.downloadUrl = downloadUrl;
	}

	@Override
	public ProductType getType() {
		return ProductType.DIGITAL;
	}

	/** Does nothing: a download never runs out. */
	@Override
	public void decreaseStock(int quantity) {
	}

	public String getDownloadUrl() {
		return downloadUrl;
	}
}
