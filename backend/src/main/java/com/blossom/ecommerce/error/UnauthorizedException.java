package com.blossom.ecommerce.error;

/** The user could not be identified. Returns 401. */
public class UnauthorizedException extends RuntimeException {

	public UnauthorizedException(String message) {
		super(message);
	}
}
