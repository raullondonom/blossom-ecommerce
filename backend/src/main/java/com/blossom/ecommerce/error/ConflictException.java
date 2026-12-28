package com.blossom.ecommerce.error;

/** The request is valid but clashes with the current data. Returns 409. */
public class ConflictException extends RuntimeException {

	public ConflictException(String message) {
		super(message);
	}
}
