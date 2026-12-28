package com.blossom.ecommerce.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import com.blossom.ecommerce.support.TestAccounts;
import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityConfigTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private TestAccounts accounts;

	@Autowired
	private UserRepository users;

	@Autowired
	private SecretKey ownKey;

	@BeforeEach
	void cleanDatabase() {
		users.deleteAll();
	}

	@Test
	void healthIsPublic() throws Exception {
		mockMvc.perform(get("/actuator/health")).andExpect(status().isOk());
	}

	@Test
	void apiDocsArePublic() throws Exception {
		mockMvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
		mockMvc.perform(get("/swagger-ui.html")).andExpect(status().is3xxRedirection());
		mockMvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk());
	}

	@ParameterizedTest(name = "{0} {1}")
	@CsvSource(delimiter = '|', textBlock = """
			# method | path                 | visitor | customer | admin
			GET      | /api/products        | 200     | 200      | 200
			GET      | /api/products/999999 | 404     | 404      | 404
			POST     | /api/products        | 401     | 403      | 400
			PUT      | /api/products/999999 | 401     | 403      | 400
			DELETE   | /api/products/999999 | 401     | 403      | 404
			GET      | /api/orders          | 401     | 200      | 200
			POST     | /api/orders          | 401     | 400      | 400
			POST     | /api/auth/login      | 400     | 400      | 400
			GET      | /api/unknown         | 401     | 404      | 404
			GET      | /actuator/env        | 401     | 404      | 404
			""")
	void everyRoleOnlyReachesItsPaths(HttpMethod method, String path, int visitor, int customer, int admin)
			throws Exception {
		mockMvc.perform(emptyRequest(method, path)).andExpect(status().is(visitor));
		mockMvc.perform(emptyRequest(method, path).header("Authorization", accounts.signIn("customer", Role.CUSTOMER)))
				.andExpect(status().is(customer));
		mockMvc.perform(emptyRequest(method, path).header("Authorization", accounts.signIn("admin", Role.ADMIN)))
				.andExpect(status().is(admin));
	}

	@Test
	void expiredTokenIsRejected() throws Exception {
		String current = token(ownKey, Instant.now().plus(1, ChronoUnit.HOURS));
		mockMvc.perform(get("/api/orders").header("Authorization", "Bearer " + current)).andExpect(status().isOk());

		assertRejected(token(ownKey, Instant.now().minus(1, ChronoUnit.HOURS)));
	}

	@Test
	void tokenSignedWithAnotherKeyIsRejected() throws Exception {
		SecretKey otherKey = new SecretKeySpec("another-secret-with-more-than-32-characters".getBytes(), "HmacSHA256");

		assertRejected(token(otherKey, Instant.now().plus(1, ChronoUnit.HOURS)));
	}

	@Test
	void unsignedTokenIsRejected() throws Exception {
		String header = base64("{\"alg\":\"none\"}");
		String claims = base64("{\"sub\":\"1\",\"role\":\"ADMIN\",\"exp\":4102444800}");

		assertRejected(header + "." + claims + ".");
	}

	@Test
	void frontendOriginIsAllowed() throws Exception {
		mockMvc.perform(options("/api/products")
						.header("Origin", "http://localhost:5173")
						.header("Access-Control-Request-Method", "GET"))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
	}

	private MockHttpServletRequestBuilder emptyRequest(HttpMethod method, String path) {
		return request(method, path).contentType(MediaType.APPLICATION_JSON).content("{}");
	}

	private void assertRejected(String token) throws Exception {
		mockMvc.perform(get("/api/orders").header("Authorization", "Bearer " + token))
				.andExpect(status().isUnauthorized());
	}

	private String token(SecretKey key, Instant expiresAt) {
		JwtClaimsSet claims = JwtClaimsSet.builder().subject("1").claim("role", "ADMIN")
				.issuedAt(expiresAt.minus(2, ChronoUnit.HOURS)).expiresAt(expiresAt).build();
		return NimbusJwtEncoder.withSecretKey(key).algorithm(MacAlgorithm.HS256).build()
				.encode(JwtEncoderParameters.from(claims)).getTokenValue();
	}

	private String base64(String json) {
		return Base64.getUrlEncoder().withoutPadding().encodeToString(json.getBytes());
	}
}
