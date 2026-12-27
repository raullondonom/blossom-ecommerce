package com.blossom.ecommerce.product;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

/** Body to create or update a product. The "type" field decides which fields are read and validated. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
		@JsonSubTypes.Type(value = PhysicalProductRequest.class, name = "PHYSICAL"),
		@JsonSubTypes.Type(value = DigitalProductRequest.class, name = "DIGITAL")
})
public sealed interface ProductRequest permits PhysicalProductRequest, DigitalProductRequest {
}
