package com.blossom.ecommerce.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

	private static final String ANA = """
			{"name":"Ana Ruiz","email":"Ana@Example.com","password":"secret123","role":"ADMIN"}""";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserRepository users;

	@BeforeEach
	void cleanDatabase() {
		users.deleteAll();
	}

	@Test
	void registeredUserIsACustomerWithAValidToken() throws Exception {
		String body = send("register", ANA)
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.user.email").value("ana@example.com"))
				.andExpect(jsonPath("$.user.role").value("CUSTOMER"))
				.andReturn().getResponse().getContentAsString();

		assertThat(users.findByEmail("ana@example.com").orElseThrow().getPasswordHash()).isNotEqualTo("secret123");
		String token = JsonPath.read(body, "$.token");
		mockMvc.perform(get("/api/unknown").header("Authorization", "Bearer " + token))
				.andExpect(status().isNotFound());
	}

	@Test
	void loginChecksThePassword() throws Exception {
		send("register", ANA);

		send("login", """
				{"email":"Ana@Example.com","password":"secret123"}""").andExpect(status().isOk());
		send("login", """
				{"email":"ana@example.com","password":"wrong-password"}""").andExpect(status().isUnauthorized());
	}

	@Test
	void emailIsUniqueIgnoringCase() throws Exception {
		send("register", ANA).andExpect(status().isCreated());

		send("register", ANA.replace("Ana@Example.com", "ANA@example.COM")).andExpect(status().isConflict());
		assertThat(users.count()).isEqualTo(1);
	}

	@Test
	void unknownEmailAndWrongPasswordGiveTheSameAnswer() throws Exception {
		send("register", ANA);

		String wrongPassword = failedLogin("ana@example.com");
		String unknownEmail = failedLogin("nobody@example.com");

		assertThat(unknownEmail).isEqualTo(wrongPassword);
	}

	@Test
	void passwordLimitCountsBytesAndNotCharacters() throws Exception {
		send("register", withPassword("ñ".repeat(36))).andExpect(status().isCreated());
		send("register", withPassword("ñ".repeat(37)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.password").value("must be at most 72 bytes"));
	}

	private String withPassword(String password) {
		return ANA.replace("secret123", password);
	}

	private String failedLogin(String email) throws Exception {
		return send("login", """
				{"email":"%s","password":"wrong-password"}""".formatted(email))
				.andExpect(status().isUnauthorized())
				.andReturn().getResponse().getContentAsString();
	}

	private ResultActions send(String action, String json) throws Exception {
		return mockMvc.perform(post("/api/auth/" + action).contentType(MediaType.APPLICATION_JSON).content(json));
	}
}
