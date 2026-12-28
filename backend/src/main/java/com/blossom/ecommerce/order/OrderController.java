package com.blossom.ecommerce.order;

import java.util.List;

import com.blossom.ecommerce.config.OpenApiConfig;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Orders of the signed-in user, who is always taken from the token. */
@SecurityRequirement(name = OpenApiConfig.BEARER)
@RestController
@RequestMapping("/api/orders")
public class OrderController {

	private final OrderService orderService;

	public OrderController(OrderService orderService) {
		this.orderService = orderService;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public OrderResponse create(@AuthenticationPrincipal Jwt token, @Valid @RequestBody OrderRequest request) {
		return orderService.create(userId(token), request);
	}

	@GetMapping
	public List<OrderResponse> history(@AuthenticationPrincipal Jwt token) {
		return orderService.history(userId(token));
	}

	private Long userId(Jwt token) {
		return Long.valueOf(token.getSubject());
	}
}
