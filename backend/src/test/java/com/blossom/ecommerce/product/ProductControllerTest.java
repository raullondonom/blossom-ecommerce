package com.blossom.ecommerce.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.TokenService;
import com.blossom.ecommerce.user.User;
import com.blossom.ecommerce.user.UserRepository;
import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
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
