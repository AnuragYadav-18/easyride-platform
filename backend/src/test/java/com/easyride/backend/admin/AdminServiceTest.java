package com.easyride.backend.admin;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static com.easyride.backend.admin.AdminDtos.CreateMidAdminRequest;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository users;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AdminService service;

    @BeforeEach
    void setUp() {
        service = new AdminService(users, passwordEncoder);
    }

    @Test
    void createMidAdminPersistsHashedPasswordAndRole() {
        CreateMidAdminRequest request = new CreateMidAdminRequest(
                "Suresh Kumar", "SURESH@EXAMPLE.COM", "9876500001", "Strong@123",
                "Karnataka", "Bengaluru", "Bengaluru Urban");

        when(users.existsByEmailIgnoreCase("suresh@example.com")).thenReturn(false);
        when(users.existsByPhone("9876500001")).thenReturn(false);
        when(passwordEncoder.encode("Strong@123")).thenReturn("bcrypt-hash");
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.createMidAdmin(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(users).save(captor.capture());
        User saved = captor.getValue();

        assertEquals("Suresh Kumar", saved.getName());
        assertEquals("suresh@example.com", saved.getEmail());
        assertEquals("9876500001", saved.getPhone());
        assertEquals("bcrypt-hash", saved.getPasswordHash());
        assertEquals(Role.MID_ADMIN, saved.getRole());
        assertFalse(saved.isBlocked());
        assertEquals("suresh@example.com", response.email());
        assertEquals(Role.MID_ADMIN.name(), saved.getRole().name());
    }

    @Test
    void createMidAdminRejectsDuplicateEmail() {
        CreateMidAdminRequest request = new CreateMidAdminRequest(
                "Suresh Kumar", "suresh@example.com", "9876500001", "Strong@123",
                null, null, null);
        when(users.existsByEmailIgnoreCase("suresh@example.com")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.createMidAdmin(request));

        assertEquals(409, exception.getStatusCode().value());
        verify(users, never()).save(any());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void createMidAdminRejectsDuplicatePhone() {
        CreateMidAdminRequest request = new CreateMidAdminRequest(
                "Suresh Kumar", "suresh@example.com", "9876500001", "Strong@123",
                null, null, null);
        when(users.existsByEmailIgnoreCase("suresh@example.com")).thenReturn(false);
        when(users.existsByPhone("9876500001")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.createMidAdmin(request));

        assertEquals(409, exception.getStatusCode().value());
        verify(users, never()).save(any());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void listMidAdminsQueriesOnlyMidAdminRole() {
        User midAdmin = user(10L, Role.MID_ADMIN, false);
        when(users.findAllByRoleOrderByIdAsc(Role.MID_ADMIN)).thenReturn(List.of(midAdmin));

        var result = service.listMidAdmins();

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).id());
        verify(users).findAllByRoleOrderByIdAsc(Role.MID_ADMIN);
        verify(users, never()).findAll();
    }

    @Test
    void setMidAdminBlockedUpdatesOnlyMidAdmin() {
        User midAdmin = user(10L, Role.MID_ADMIN, false);
        when(users.findById(10L)).thenReturn(Optional.of(midAdmin));
        when(users.save(midAdmin)).thenReturn(midAdmin);

        var response = service.setMidAdminBlocked(10L, true);

        assertTrue(midAdmin.isBlocked());
        assertTrue(response.blocked());
        verify(users).save(midAdmin);
    }

    @Test
    void nonMidAdminCannotBeBlockedThroughMidAdminEndpoint() {
        User normalUser = user(11L, Role.USER, false);
        when(users.findById(11L)).thenReturn(Optional.of(normalUser));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.setMidAdminBlocked(11L, true));

        assertEquals(404, exception.getStatusCode().value());
        verify(users, never()).save(any());
    }

    @Test
    void deleteMidAdminIsGuardedUntilOwnershipTransferExists() {
        User midAdmin = user(10L, Role.MID_ADMIN, false);
        when(users.findById(10L)).thenReturn(Optional.of(midAdmin));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.deleteMidAdmin(10L));

        assertEquals(409, exception.getStatusCode().value());
        assertTrue(exception.getReason().contains("ownership transfer"));
        verify(users, never()).delete(any());
    }

    @Test
    void deleteUnknownMidAdminReturnsNotFound() {
        when(users.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.deleteMidAdmin(99L));

        assertEquals(404, exception.getStatusCode().value());
        verify(users, never()).delete(any());
    }

    private static User user(Long id, Role role, boolean blocked) {
        User user = new User();
        try {
            var field = User.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(user, id);
        } catch (ReflectiveOperationException exception) {
            throw new AssertionError(exception);
        }
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPhone("9876500001");
        user.setPasswordHash("hash");
        user.setRole(role);
        user.setBlocked(blocked);
        return user;
    }
}
