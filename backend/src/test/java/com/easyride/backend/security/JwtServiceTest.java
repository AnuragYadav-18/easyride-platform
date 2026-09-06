package com.easyride.backend.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private final JwtService jwtService = new JwtService(
            "test-secret-that-is-long-enough-for-hmac-signing", 3_600_000L);

    @Test
    void generatedTokenContainsUsernameAndIsValid() {
        String token = jwtService.generateToken("user@example.com", "USER");

        assertEquals("user@example.com", jwtService.extractUsername(token));
        assertTrue(jwtService.isTokenValid(token, "user@example.com"));
        assertFalse(jwtService.isTokenValid(token, "other@example.com"));
    }
}
