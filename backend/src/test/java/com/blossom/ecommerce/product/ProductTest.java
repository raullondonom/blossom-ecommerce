package com.blossom.ecommerce.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;

import com.blossom.ecommerce.error.ConflictException;

import org.junit.jupiter.api.Test;

class ProductTest {

	@Test
	void physicalProductSellsUntilItsLastUnit() {
		PhysicalProduct mouse = new PhysicalProduct("Mouse", null, BigDecimal.TEN, Category.ELECTRONICS,
				BigDecimal.ONE, 3);

		mouse.decreaseStock(2);
		assertThatThrownBy(() -> mouse.decreaseStock(2))
				.isInstanceOf(ConflictException.class)
				.hasMessage("Not enough stock of 'Mouse': 2 requested, 1 available");
		assertThat(mouse.getStock()).isEqualTo(1);

		mouse.decreaseStock(1);
		assertThat(mouse.getStock()).isZero();
	}

	@Test
	void digitalProductNeverRunsOut() {
		Product editor = new DigitalProduct("Editor", null, BigDecimal.TEN, Category.SOFTWARE,
				"https://example.com/editor.zip");

		editor.decreaseStock(Integer.MAX_VALUE);

		assertThat(editor.getType()).isEqualTo(ProductType.DIGITAL);
	}
}
