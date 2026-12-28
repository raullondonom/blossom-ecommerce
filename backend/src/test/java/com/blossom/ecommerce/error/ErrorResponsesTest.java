package com.blossom.ecommerce.error;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.sql.SQLException;

import org.apache.tomcat.util.http.InvalidParameterException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ErrorResponsesTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void everyInvalidFieldHasItsMessage() throws Exception {
		register("{\"name\":\"\",\"email\":\"ana\",\"password\":\"secret123\"}")
				.andExpect(status().isBadRequest())
				.andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.detail").value("Validation failed"))
				.andExpect(jsonPath("$.errors.name").value("must not be blank"))
				.andExpect(jsonPath("$.errors.email").value("must be a well-formed email address"));
	}

	@Test
	void wrongTypesNameTheFieldWithoutJavaDetails() throws Exception {
		register("{\"name\":{},\"email\":\"ana@example.com\",\"password\":\"secret123\"}")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.name").value("has an invalid value"));
		mockMvc.perform(get("/api/products?minPrice=abc"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.minPrice").value("has an invalid value"));
		register("{").andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail").value("The request body is missing or malformed"));
	}

	@Test
	void securityErrorsUseTheSameFormat() throws Exception {
		mockMvc.perform(get("/api/orders"))
				.andExpect(status().isUnauthorized())
				.andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
				.andExpect(jsonPath("$.detail").value("Sign in to continue"));
		mockMvc.perform(get("/api/orders").header("Authorization", "Bearer altered"))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Sign in to continue"));
	}

	@Test
	void databaseAndUnexpectedErrorsHideInternalDetails() throws Exception {
		MockMvc failing = MockMvcBuilders.standaloneSetup(new FailingController())
				.setControllerAdvice(new GlobalExceptionHandler()).build();

		failing.perform(get("/duplicate")).andExpect(status().isConflict())
				.andExpect(content().string(not(containsString("secret detail"))));
		failing.perform(get("/invalid-text")).andExpect(status().isBadRequest())
				.andExpect(content().string(not(containsString("secret detail"))));
		failing.perform(get("/bad-query")).andExpect(status().isBadRequest())
				.andExpect(content().string(not(containsString("secret detail"))));
		failing.perform(get("/bug")).andExpect(status().isInternalServerError())
				.andExpect(content().string(not(containsString("secret detail"))));
	}

	private ResultActions register(String json) throws Exception {
		return mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(json));
	}

	@RestController
	private static class FailingController {

		@GetMapping("/duplicate")
		void duplicate() {
			throw new DataIntegrityViolationException("secret detail", new SQLException("secret detail", "23505"));
		}

		@GetMapping("/invalid-text")
		void invalidText() {
			throw new DataIntegrityViolationException("secret detail", new SQLException("secret detail", "22021"));
		}

		@GetMapping("/bad-query")
		void badQuery() {
			throw new InvalidParameterException("secret detail");
		}

		@GetMapping("/bug")
		void bug() {
			throw new IllegalStateException("secret detail");
		}
	}
}
