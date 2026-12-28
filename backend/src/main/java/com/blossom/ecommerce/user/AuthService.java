package com.blossom.ecommerce.user;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import com.blossom.ecommerce.error.ConflictException;
import com.blossom.ecommerce.error.InvalidFieldException;
import com.blossom.ecommerce.error.UnauthorizedException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Registration and login rules. */
@Service
public class AuthService {

	private static final int BCRYPT_MAX_BYTES = 72;

	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokens;
	private final String unknownUserHash;

	public AuthService(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokens) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.tokens = tokens;
		this.unknownUserHash = passwordEncoder.encode(UUID.randomUUID().toString());
	}

	/** Creates a customer account and signs the user in. */
	@Transactional
	public AuthResponse register(RegisterRequest request) {
		// BCrypt limits bytes, not characters: accents and emojis use more than one.
		if (request.password().getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
			throw new InvalidFieldException("password", "must be at most 72 bytes");
		}
		String email = normalize(request.email());
		if (users.existsByEmail(email)) {
			throw new ConflictException("Email is already registered");
		}
		String hash = passwordEncoder.encode(request.password());
		return authenticate(users.save(new User(request.name().strip(), email, hash, Role.CUSTOMER)));
	}

	/** Checks the credentials without revealing whether the email exists. */
	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		Optional<User> user = users.findByEmail(normalize(request.email()));
		// Always compares a hash: answering faster for an unknown email would reveal it is not registered.
		String hash = user.map(User::getPasswordHash).orElse(unknownUserHash);
		boolean passwordMatches = passwordEncoder.matches(request.password(), hash);
		return user.filter(found -> passwordMatches)
				.map(this::authenticate)
				.orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
	}

	private AuthResponse authenticate(User user) {
		Jwt jwt = tokens.issue(user);
		return new AuthResponse(jwt.getTokenValue(), jwt.getExpiresAt(),
				new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole()));
	}

	private String normalize(String email) {
		return email.toLowerCase(Locale.ROOT);
	}
}
