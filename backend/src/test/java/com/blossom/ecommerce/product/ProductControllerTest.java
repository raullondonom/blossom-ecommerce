package com.blossom.ecommerce.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.net.URI;
import java.util.List;

import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.TokenService;
import com.blossom.ecommerce.user.User;
import com.blossom.ecommerce.user.UserRepository;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProductControllerTest {

	private static final String MOUSE = """
			{"type":"PHYSICAL","name":"Wireless Mouse","price":25.90,"category":"ELECTRONICS","weightKg":0.12,"stock":8}""";
	private static final String EDITOR = """
			{"type":"DIGITAL","name":"Photo Editor","price":49,"category":"SOFTWARE","downloadUrl":"https://example.com/editor.zip"}""";
	private static final String EDITOR_WITHOUT_LINK = """
			{"type":"DIGITAL","name":"Photo Editor 2","price":59,"category":"SOFTWARE"}""";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private ProductRepository products;

	@Autowired
	private UserRepository users;

	@Autowired
	private TokenService tokens;

	private String admin;
	private String customer;

	@BeforeEach
	void cleanDatabase() {
		products.deleteAll();
		users.deleteAll();
		admin = tokenFor(Role.ADMIN);
		customer = tokenFor(Role.CUSTOMER);
	}

	@Test
	void adminManagesAPhysicalProduct() throws Exception {
		long id = create(MOUSE);

		send(put("/api/products/" + id), admin, MOUSE.replace("25.90", "19.90"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.price").value(19.90));
		mockMvc.perform(get("/api/products"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].stock").value(8))
				.andExpect(jsonPath("$.page.size").value(12))
				.andExpect(jsonPath("$.page.totalElements").value(1));

		mockMvc.perform(delete("/api/products/" + id).header("Authorization", "Bearer " + admin))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/products/" + id)).andExpect(status().isNotFound());
	}

	@Test
	void digitalProductKeepsItsLinkPrivate() throws Exception {
		send(post("/api/products"), admin, EDITOR_WITHOUT_LINK).andExpect(status().isBadRequest());
		long id = create(EDITOR);

		send(put("/api/products/" + id), admin, EDITOR_WITHOUT_LINK)
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Photo Editor 2"))
				.andExpect(jsonPath("$.downloadUrl").doesNotExist());

		DigitalProduct saved = (DigitalProduct) products.findById(id).orElseThrow();
		assertThat(saved.getDownloadUrl()).isEqualTo("https://example.com/editor.zip");
	}

	@Test
	void typeCannotChangeAndCustomersCannotWrite() throws Exception {
		long id = create(MOUSE);

		send(put("/api/products/" + id), admin, EDITOR).andExpect(status().isConflict());
		send(post("/api/products"), admin, MOUSE.replace("PHYSICAL", "OTHER"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.type").value("has an invalid value"));
		send(post("/api/products"), customer, MOUSE).andExpect(status().isForbidden());
	}

	@Test
	void valuesThatWouldChangeSilentlyAreRejected() throws Exception {
		send(post("/api/products"), admin, MOUSE.replace("\"stock\":8", "\"stock\":1.5"))
				.andExpect(status().isBadRequest());
		send(post("/api/products"), admin, MOUSE.replace("\"ELECTRONICS\"", "0"))
				.andExpect(status().isBadRequest());
		mockMvc.perform(get("/api/products?page=2147483647")).andExpect(status().isBadRequest());
	}

	@ParameterizedTest
	@CsvSource(delimiter = '|', textBlock = """
			name=MOUSE                                          | Mouse A,Mouse B
			category=BOOKS                                      | Guide 100%
			minPrice=10&maxPrice=20                             | Mouse A,Mouse B
			name=mouse&category=ELECTRONICS&minPrice=20.00      | Mouse B
			name=%25                                            | Guide 100%
			name=&category=&minPrice=&maxPrice=&sort=price,desc | Guide 100%,Mouse B,Mouse A
			""")
	void searchCombinesTheFilters(String query, String expected) throws Exception {
		saveBook("Guide 100%", "30");
		savePhysical("Mouse A", "10");
		savePhysical("Mouse B", "20");

		assertThat(names(query)).containsExactlyInAnyOrder(expected.split(","));
	}

	@Test
	void equalPricesDoNotRepeatBetweenPages() throws Exception {
		savePhysical("C", "5");
		savePhysical("A", "10");
		savePhysical("B", "10");

		assertThat(names("sort=price,desc&size=1&page=0")).containsExactly("A");
		assertThat(names("sort=price,desc&size=1&page=1")).containsExactly("B");
		assertThat(names("sort=price,desc&size=1&page=2")).containsExactly("C");
	}

	@ParameterizedTest
	@ValueSource(strings = { "minPrice=20&maxPrice=10", "sort=downloadUrl", "category=TOYS", "minPrice=abc", "maxPrice=-1",
			"minPrice=1e2147483647" })
	void invalidSearchIsRejected(String query) throws Exception {
		mockMvc.perform(get("/api/products?" + query)).andExpect(status().isBadRequest());
	}

	private void savePhysical(String name, String price) {
		products.save(new PhysicalProduct(name, null, new BigDecimal(price), Category.ELECTRONICS, BigDecimal.ONE, 1));
	}

	private void saveBook(String name, String price) {
		products.save(new DigitalProduct(name, null, new BigDecimal(price), Category.BOOKS, "https://example.com/a.pdf"));
	}

	private List<String> names(String query) throws Exception {
		String body = mockMvc.perform(get(URI.create("/api/products?" + query)))
				.andExpect(status().isOk())
				.andReturn().getResponse().getContentAsString();
		return JsonPath.read(body, "$.content[*].name");
	}

	private long create(String json) throws Exception {
		String body = send(post("/api/products"), admin, json)
				.andExpect(status().isCreated())
				.andReturn().getResponse().getContentAsString();
		return JsonPath.<Integer>read(body, "$.id");
	}

	private ResultActions send(MockHttpServletRequestBuilder request, String token, String json) throws Exception {
		return mockMvc.perform(request.header("Authorization", "Bearer " + token)
				.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private String tokenFor(Role role) {
		User user = users.save(new User(role.name(), role.name().toLowerCase() + "@example.com", "hash", role));
		return tokens.issue(user).getTokenValue();
	}
}
