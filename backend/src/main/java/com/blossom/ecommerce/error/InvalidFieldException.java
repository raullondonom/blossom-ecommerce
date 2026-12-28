package com.blossom.ecommerce.error;

/** A field breaks a rule that annotations cannot check. Returns 400, like any other validation error. */
public class InvalidFieldException extends RuntimeException {

	private final String field;

	public InvalidFieldException(String field, String message) {
		super(message);
		this.field = field;
	}

	public String getField() {
		return field;
	}
}
