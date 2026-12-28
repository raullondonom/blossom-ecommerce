package com.blossom.ecommerce.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Collectors;

import com.blossom.ecommerce.product.Category;
import com.blossom.ecommerce.product.DigitalProduct;
import com.blossom.ecommerce.product.PhysicalProduct;
import com.blossom.ecommerce.product.ProductRepository;
import com.blossom.ecommerce.support.TestAccounts;
import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.UserRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private OrderRepository orders;

	@Autowired
	private ProductRepository products;

	@Autowired
	private UserRepository users;

	@Autowired
	private TestAccounts accounts;

	private PhysicalProduct mouse;
	private DigitalProduct editor;
	private String ana;

	@BeforeEach
	void createData() {
		cleanDatabase();
		mouse = products.save(new PhysicalProduct("Mouse", null, new BigDecimal("25.90"), Category.ELECTRONICS,
				BigDecimal.ONE, 8));
		editor = products.save(new DigitalProduct("Editor", null, new BigDecimal("49.00"), Category.SOFTWARE,
				"https://example.com/editor.zip"));
		ana = accounts.signIn("ana", Role.CUSTOMER);
	}

	@AfterEach
	void cleanDatabase() {
		orders.deleteAll();
		products.deleteAll();
		users.deleteAll();
	}

	@Test
	void orderAddsRepeatedProductsAndUsesOurPrices() throws Exception {
		buy(ana, """
				{"items":[{"productId":%1$d,"quantity":1,"unitPrice":0.01},{"productId":%2$d,"quantity":1},
				{"productId":%1$d,"quantity":1}]}""".formatted(mouse.getId(), editor.getId()))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.total").value(100.80))
				.andExpect(jsonPath("$.items.length()").value(2))
				.andExpect(jsonPath("$.items[0].quantity").value(2))
				.andExpect(jsonPath("$.items[0].subtotal").value(51.80))
				.andExpect(jsonPath("$.items[0].downloadUrl").isEmpty())
				.andExpect(jsonPath("$.items[1].downloadUrl").value("https://example.com/editor.zip"));
	}

	@Test
	void historyIsPrivateNewestFirstAndKeepsThePurchasePrice() throws Exception {
		buy(ana, items(mouse.getId(), 1)).andExpect(status().isCreated());
		mouse.update("Mouse 2", null, new BigDecimal("99.00"), Category.ELECTRONICS, BigDecimal.ONE, 8);
		products.save(mouse);
		buy(ana, items(editor.getId(), 1)).andExpect(status().isCreated());

		history(ana)
				.andExpect(jsonPath("$.length()").value(2))
				.andExpect(jsonPath("$[0].items[0].productName").value("Editor"))
				.andExpect(jsonPath("$[0].items[0].downloadUrl").value("https://example.com/editor.zip"))
				.andExpect(jsonPath("$[1].items[0].productName").value("Mouse"))
				.andExpect(jsonPath("$[1].total").value(25.90));
		history(accounts.signIn("luis", Role.CUSTOMER)).andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void unknownProductSavesNothing() throws Exception {
		buy(ana, """
				{"items":[{"productId":%d,"quantity":1},{"productId":999999,"quantity":1}]}""".formatted(mouse.getId()))
				.andExpect(status().isNotFound());

		assertThat(orders.count()).isZero();
	}

	@Test
	void purchaseTakesTheStockUntilItRunsOut() throws Exception {
		buy(ana, items(mouse.getId(), 7)).andExpect(status().isCreated());
		buy(ana, items(mouse.getId(), 2)).andExpect(status().isConflict());
		assertThat(stockOf(mouse)).isEqualTo(1);

		buy(ana, items(mouse.getId(), 1)).andExpect(status().isCreated());
		assertThat(stockOf(mouse)).isZero();
		buy(ana, items(editor.getId(), 99)).andExpect(status().isCreated());
	}

	@Test
	void orderWithoutEnoughStockLeavesTheOtherProductsUntouched() throws Exception {
		PhysicalProduct soldOut = products.save(new PhysicalProduct("Keyboard", null, BigDecimal.TEN,
				Category.ELECTRONICS, BigDecimal.ONE, 0));

		buy(ana, """
				{"items":[{"productId":%d,"quantity":1},{"productId":%d,"quantity":1}]}"""
				.formatted(mouse.getId(), soldOut.getId())).andExpect(status().isConflict());

		assertThat(stockOf(mouse)).isEqualTo(8);
		assertThat(orders.count()).isZero();
	}

	@Test
	void simultaneousPurchasesNeverOversell() throws Exception {
		PhysicalProduct lamp = products.save(new PhysicalProduct("Lamp", null, BigDecimal.TEN, Category.HOME,
				BigDecimal.ONE, 5));

		List<Integer> results = buyAtTheSameTime(Collections.nCopies(10, items(lamp.getId(), 1)));

		assertThat(results).containsOnly(201, 409);
		assertThat(Collections.frequency(results, 201)).isEqualTo(5);
		assertThat(stockOf(lamp)).isZero();
	}

	@Test
	void simultaneousOrdersWithTheSameProductsDoNotBlockEachOther() throws Exception {
		PhysicalProduct lamp = products.save(new PhysicalProduct("Lamp", null, BigDecimal.TEN, Category.HOME,
				BigDecimal.ONE, 30));
		PhysicalProduct chair = products.save(new PhysicalProduct("Chair", null, BigDecimal.TEN, Category.HOME,
				BigDecimal.ONE, 30));
		List<String> requests = new ArrayList<>();
		for (int i = 0; i < 10; i++) {
			requests.add(items(List.of(lamp.getId(), chair.getId()), 1));
			requests.add(items(List.of(chair.getId(), lamp.getId()), 1));
		}

		assertThat(buyAtTheSameTime(requests)).hasSize(20).containsOnly(201);
		assertThat(stockOf(lamp)).isEqualTo(10);
		assertThat(stockOf(chair)).isEqualTo(10);
	}

	@Test
	void nextPurchaseUsesTheLatestProductData() throws Exception {
		String admin = accounts.signIn("admin", Role.ADMIN);
		buy(ana, items(mouse.getId(), 1)).andExpect(status().isCreated());

		mockMvc.perform(put("/api/products/" + mouse.getId()).header("Authorization", admin)
				.contentType(MediaType.APPLICATION_JSON).content("""
						{"type":"PHYSICAL","name":"Mouse 2","price":30,"category":"ELECTRONICS","weightKg":1,"stock":1}"""))
				.andExpect(status().isOk());
		buy(ana, items(mouse.getId(), 1)).andExpect(status().isCreated())
				.andExpect(jsonPath("$.items[0].productName").value("Mouse 2"))
				.andExpect(jsonPath("$.total").value(30));
		buy(ana, items(mouse.getId(), 1)).andExpect(status().isConflict());

		mockMvc.perform(delete("/api/products/" + editor.getId()).header("Authorization", admin))
				.andExpect(status().isNoContent());
		buy(ana, items(editor.getId(), 1)).andExpect(status().isNotFound());
	}

	@Test
	void largestOrderIsAcceptedAndOneMoreLineIsNot() throws Exception {
		List<Long> ids = new ArrayList<>();
		for (int i = 0; i < 51; i++) {
			ids.add(products.save(new DigitalProduct("Course " + i, null, new BigDecimal("99999999.99"),
					Category.SOFTWARE, "https://example.com/course.zip")).getId());
		}

		buy(ana, items(ids.subList(0, 50), 99))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.items.length()").value(50))
				.andExpect(jsonPath("$.total").value(494_999_999_950.50));
		buy(ana, items(ids, 1))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.items").exists());
	}

	@Test
	void soldProductCannotBeDeleted() throws Exception {
		buy(ana, items(mouse.getId(), 1)).andExpect(status().isCreated());

		mockMvc.perform(delete("/api/products/" + mouse.getId())
				.header("Authorization", accounts.signIn("admin", Role.ADMIN)))
				.andExpect(status().isConflict());
		assertThat(products.existsById(mouse.getId())).isTrue();
	}

	@Test
	void tokenOfADeletedAccountIsRejected() throws Exception {
		users.deleteAll();

		buy(ana, items(mouse.getId(), 1)).andExpect(status().isUnauthorized());
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"{}",
			"{\"items\":[]}",
			"{\"items\":[null]}",
			"{\"items\":[{\"quantity\":1}]}",
			"{\"items\":[{\"productId\":ID}]}",
			"{\"items\":[{\"productId\":ID,\"quantity\":0}]}",
			"{\"items\":[{\"productId\":ID,\"quantity\":100}]}",
			"{\"items\":[{\"productId\":ID,\"quantity\":60},{\"productId\":ID,\"quantity\":40}]}"
	})
	void invalidOrderIsRejected(String json) throws Exception {
		buy(ana, json.replace("ID", mouse.getId().toString())).andExpect(status().isBadRequest());
	}

	private int stockOf(PhysicalProduct product) {
		return ((PhysicalProduct) products.findById(product.getId()).orElseThrow()).getStock();
	}

	private String items(Long productId, int quantity) {
		return items(List.of(productId), quantity);
	}

	private String items(List<Long> productIds, int quantity) {
		return productIds.stream()
				.map(id -> "{\"productId\":%d,\"quantity\":%d}".formatted(id, quantity))
				.collect(Collectors.joining(",", "{\"items\":[", "]}"));
	}

	private List<Integer> buyAtTheSameTime(List<String> requests) throws Exception {
		List<Callable<Integer>> purchases = requests.stream()
				.<Callable<Integer>>map(json -> () -> buy(ana, json).andReturn().getResponse().getStatus())
				.toList();
		List<Integer> results = new ArrayList<>();
		try (ExecutorService buyers = Executors.newFixedThreadPool(10)) {
			for (Future<Integer> result : buyers.invokeAll(purchases)) {
				results.add(result.get());
			}
		}
		return results;
	}

	private ResultActions buy(String token, String json) throws Exception {
		return mockMvc.perform(post("/api/orders").header("Authorization", token)
				.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private ResultActions history(String token) throws Exception {
		return mockMvc.perform(get("/api/orders").header("Authorization", token))
				.andExpect(status().isOk());
	}
}
