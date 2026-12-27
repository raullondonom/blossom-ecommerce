package com.blossom.ecommerce.user;

import java.time.Instant;

import com.blossom.ecommerce.config.JwtProperties;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/** Creates the signed tokens that identify a user in private requests. */
@Service
public class TokenService {

	private final JwtEncoder encoder;
	private final JwtProperties properties;

	public TokenService(JwtEncoder encoder, JwtProperties properties) {
		this.encoder = encoder;
		this.properties = properties;
	}

	/** Issues a token with the user id as subject and the role as a claim. */
	public Jwt issue(User user) {
		Instant now = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.subject(user.getId().toString())
				.issuedAt(now)
				.expiresAt(now.plus(properties.expiration()))
				.claim("role", user.getRole().name())
				.build();
		return encoder.encode(JwtEncoderParameters.from(claims));
	}
}
