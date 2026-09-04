package com.easyride.backend.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class PasswordEncoderTest {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @Test
    void passwordIsStoredAsBCryptHashAndMatchesOriginal() {
        String rawPassword = "SecurePass@123";
        String hash = encoder.encode(rawPassword);

        assertNotEquals(rawPassword, hash);
        assertTrue(hash.startsWith("$2a$") || hash.startsWith("$2b$"));
        assertTrue(encoder.matches(rawPassword, hash));
        assertFalse(encoder.matches("WrongPass@123", hash));
    }
}
