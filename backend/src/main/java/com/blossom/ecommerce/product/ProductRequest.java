package com.blossom.ecommerce.product;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import io.swagger.v3.oas.annotations.media.DiscriminatorMapping;
import io.swagger.v3.oas.annotations.media.Schema;

/** Body to create or update a product. The "type" field decides which fields are read and validated. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
		@JsonSubTypes.Type(value = PhysicalProductRequest.class, name = "PHYSICAL"),
		@JsonSubTypes.Type(value = DigitalProductRequest.class, name = "DIGITAL")
})
@Schema(discriminatorProperty = "type", discriminatorMapping = {
		@DiscriminatorMapping(value = "PHYSICAL", schema = PhysicalProductRequest.class),
		@DiscriminatorMapping(value = "DIGITAL", schema = DigitalProductRequest.class)
}, example = """
		{"type":"PHYSICAL","name":"Notebook","description":"120 pages","price":4.50,"category":"HOME","weightKg":0.3,"stock":20}""")
public sealed interface ProductRequest permits PhysicalProductRequest, DigitalProductRequest {
}
