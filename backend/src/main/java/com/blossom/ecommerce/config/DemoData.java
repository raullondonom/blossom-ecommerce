package com.blossom.ecommerce.config;

import java.math.BigDecimal;
import java.util.List;

import com.blossom.ecommerce.product.Category;
import com.blossom.ecommerce.product.DigitalProduct;
import com.blossom.ecommerce.product.PhysicalProduct;
import com.blossom.ecommerce.product.Product;
import com.blossom.ecommerce.product.ProductRepository;
import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.User;
import com.blossom.ecommerce.user.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Fills an empty database so the application can be tried at once. Never enable it on a real server. */
@Component
@ConditionalOnBooleanProperty("app.demo.enabled")
public class DemoData implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DemoData.class);

	private final UserRepository users;
	private final ProductRepository products;
	private final PasswordEncoder passwordEncoder;
	private final String password;

	public DemoData(UserRepository users, ProductRepository products, PasswordEncoder passwordEncoder,
			@Value("${app.demo.password}") String password) {
		this.users = users;
		this.products = products;
		this.passwordEncoder = passwordEncoder;
		this.password = password;
	}

	/** Does nothing when there is any user or product, so real data is never mixed with the demo. */
	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		if (users.count() > 0 || products.count() > 0) {
			return;
		}
		String hash = passwordEncoder.encode(password);
		users.save(new User("Demo Admin", "admin@blossom.test", hash, Role.ADMIN));
		users.save(new User("Demo Customer", "customer@blossom.test", hash, Role.CUSTOMER));
		products.saveAll(catalog());
		log.info("Demo data created: admin@blossom.test and customer@blossom.test");
	}

	/** Includes a last unit and a sold-out product, and enough products for a second page. */
	private List<Product> catalog() {
		return List.of(
				physical("Wireless Mouse", "Silent clicks and two years of battery.", "25.90", Category.ELECTRONICS, "0.120", 40),
				physical("Mechanical Keyboard", "Compact layout with replaceable switches.", "89.00", Category.ELECTRONICS, "0.850", 15),
				physical("Noise Cancelling Headphones", "Over-ear, 30 hours of playback.", "159.50", Category.ELECTRONICS, "0.310", 1),
				physical("Cotton T-Shirt", "Organic cotton, regular fit.", "18.00", Category.CLOTHING, "0.200", 120),
				physical("Rain Jacket", "Waterproof and foldable.", "74.90", Category.CLOTHING, "0.450", 25),
				physical("Desk Lamp", "Warm and cold light with dimmer.", "32.40", Category.HOME, "1.100", 30),
				physical("Ceramic Mug", "Holds 350 ml and is dishwasher safe.", "9.90", Category.HOME, "0.380", 0),
				physical("Software Design Basics", "Printed edition, paperback.", "38.00", Category.BOOKS, "0.700", 12),
				physical("Cookbook for Beginners", "80 recipes with everyday ingredients.", "22.50", Category.BOOKS, "0.950", 18),
				digital("Java Concurrency Guide", "E-book in PDF format.", "15.00", Category.BOOKS, "java-concurrency-guide.pdf"),
				digital("Photo Editor", "Lifetime license for one computer.", "49.00", Category.SOFTWARE, "photo-editor.zip"),
				digital("Password Manager", "One-year license for five devices.", "24.00", Category.SOFTWARE, "password-manager.zip"),
				digital("Invoice Templates", "20 editable spreadsheets.", "7.50", Category.SOFTWARE, "invoice-templates.zip"),
				digital("Icon Pack", "500 icons in SVG format.", "12.00", Category.SOFTWARE, "icon-pack.zip"));
	}

	private Product physical(String name, String description, String price, Category category, String weightKg,
			int stock) {
		return new PhysicalProduct(name, description, new BigDecimal(price), category, new BigDecimal(weightKg), stock);
	}

	private Product digital(String name, String description, String price, Category category, String file) {
		return new DigitalProduct(name, description, new BigDecimal(price), category, "https://example.com/" + file);
	}
}
