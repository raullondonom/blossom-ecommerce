package com.blossom.ecommerce.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.blossom.ecommerce.product.ProductRepository;
import com.blossom.ecommerce.user.AuthService;
import com.blossom.ecommerce.user.LoginRequest;
import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.UserRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = { "app.demo.enabled=true", "app.demo.password=demo-password",
		"spring.datasource.url=jdbc:h2:mem:demo;MODE=PostgreSQL" })
@ActiveProfiles("test")
class DemoDataTest {

	@Autowired
	private DemoData demoData;

	@Autowired
	private AuthService authService;

	@Autowired
	private UserRepository users;

	@Autowired
	private ProductRepository products;

	@Test
	void createsUsableAccountsAndNeverRepeatsTheData() {
		demoData.run(null);

		assertThat(users.count()).isEqualTo(2);
		assertThat(products.count()).isEqualTo(14);
		assertThat(authService.login(new LoginRequest("admin@blossom.test", "demo-password")).user().role())
				.isEqualTo(Role.ADMIN);
	}
}
