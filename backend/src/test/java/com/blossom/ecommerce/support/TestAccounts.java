package com.blossom.ecommerce.support;

import com.blossom.ecommerce.user.Role;
import com.blossom.ecommerce.user.TokenService;
import com.blossom.ecommerce.user.User;
import com.blossom.ecommerce.user.UserRepository;

import org.springframework.stereotype.Component;

/** Creates accounts for the tests and returns their Authorization header. */
@Component
public class TestAccounts {

	private final UserRepository users;
	private final TokenService tokens;

	TestAccounts(UserRepository users, TokenService tokens) {
		this.users = users;
		this.tokens = tokens;
	}

	public String signIn(String name, Role role) {
		User user = users.save(new User(name, name + "@example.com", "not-a-real-hash", role));
		return "Bearer " + tokens.issue(user).getTokenValue();
	}
}
