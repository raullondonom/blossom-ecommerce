package com.blossom.ecommerce.error;

/** The requested data does not exist. Returns 404. */
public class NotFoundException extends RuntimeException {

	public NotFoundException(String message) {
		super(message);
	}
}
