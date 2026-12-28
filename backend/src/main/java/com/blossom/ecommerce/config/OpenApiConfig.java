package com.blossom.ecommerce.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;

import org.springframework.context.annotation.Configuration;

/** Adds the "Authorize" button to Swagger UI. Private endpoints refer to it with SecurityRequirement. */
@Configuration
@OpenAPIDefinition(info = @Info(title = "Blossom Shop API", version = "1.0",
		description = "To use the private endpoints, sign in with POST /api/auth/login and paste the token in Authorize."))
@SecurityScheme(name = OpenApiConfig.BEARER, type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {

	public static final String BEARER = "bearerAuth";
}
