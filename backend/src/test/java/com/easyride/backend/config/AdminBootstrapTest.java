package com.easyride.backend.config;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AdminBootstrapTest {

    @Test
    void skipsBootstrapWhenRequiredConfigurationIsMissing() {
        UserRepository users = org.mockito.Mockito.mock(UserRepository.class);
        PasswordEncoder encoder = org.mockito.Mockito.mock(PasswordEncoder.class);
        AdminBootstrap bootstrap = new AdminBootstrap(users, encoder, "", "", "", "Super Admin");

        bootstrap.run();

        verify(users, never()).findByEmailIgnoreCase(any());
        verify(users, never()).save(any());
        verify(encoder, never()).encode(any());
    }

    @Test
    void createsSuperAdminWithNormalizedIdentityAndEncodedPassword() {
        UserRepository users = org.mockito.Mockito.mock(UserRepository.class);
        PasswordEncoder encoder = org.mockito.Mockito.mock(PasswordEncoder.class);
        when(users.findByEmailIgnoreCase("admin@easyride.in")).thenReturn(Optional.empty());
        when(users.existsByPhone("9876500001")).thenReturn(false);
        when(encoder.encode("StrongPass@123")).thenReturn("ENCODED_PASSWORD");

        AdminBootstrap bootstrap = new AdminBootstrap(
                users,
                encoder,
                "  Admin@EasyRide.in ",
                "StrongPass@123",
                "9876500001",
                "  EasyRide Super Admin  ");

        bootstrap.run();

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(users).save(captor.capture());

        User saved = captor.getValue();
        assertEquals("admin@easyride.in", saved.getEmail());
        assertEquals("9876500001", saved.getPhone());
        assertEquals("EasyRide Super Admin", saved.getName());
        assertEquals("ENCODED_PASSWORD", saved.getPasswordHash());
        assertEquals(Role.SUPER_ADMIN, saved.getRole());
        assertFalse(saved.isBlocked());
        verify(encoder).encode("StrongPass@123");
    }

    @Test
    void doesNotCreateDuplicateAdminWhenEmailAlreadyExists() {
        UserRepository users = org.mockito.Mockito.mock(UserRepository.class);
        PasswordEncoder encoder = org.mockito.Mockito.mock(PasswordEncoder.class);
        when(users.findByEmailIgnoreCase("admin@easyride.in")).thenReturn(Optional.of(new User()));

        AdminBootstrap bootstrap = new AdminBootstrap(
                users,
                encoder,
                "admin@easyride.in",
                "StrongPass@123",
                "9876500001",
                "Super Admin");

        bootstrap.run();

        verify(users, never()).existsByPhone(any());
        verify(users, never()).save(any());
        verify(encoder, never()).encode(any());
    }

    @Test
    void doesNotCreateDuplicateAdminWhenPhoneAlreadyExists() {
        UserRepository users = org.mockito.Mockito.mock(UserRepository.class);
        PasswordEncoder encoder = org.mockito.Mockito.mock(PasswordEncoder.class);
        when(users.findByEmailIgnoreCase("admin@easyride.in")).thenReturn(Optional.empty());
        when(users.existsByPhone("9876500001")).thenReturn(true);

        AdminBootstrap bootstrap = new AdminBootstrap(
                users,
                encoder,
                "admin@easyride.in",
                "StrongPass@123",
                "9876500001",
                "Super Admin");

        bootstrap.run();

        verify(users, never()).save(any());
        verify(encoder, never()).encode(any());
    }
}
