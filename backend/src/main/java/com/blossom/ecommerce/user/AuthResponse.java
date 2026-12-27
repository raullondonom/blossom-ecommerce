package com.blossom.ecommerce.user;

import java.time.Instant;

public record AuthResponse(String token, Instant expiresAt, UserResponse user) {
}
