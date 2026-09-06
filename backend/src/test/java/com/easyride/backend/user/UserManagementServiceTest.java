package com.easyride.backend.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserManagementServiceTest {
    @Mock UserRepository users;
    private UserManagementService service;

    @BeforeEach void setUp() { service = new UserManagementService(users); }

    @Test void listOnlyReturnsRegularUsersWithPagination() {
        User user = user(Role.USER);
        Pageable pageable = PageRequest.of(0, 20);
        when(users.findAllByRole(Role.USER, pageable)).thenReturn(new PageImpl<>(List.of(user), pageable, 1));

        assertThat(service.listUsers(pageable).getContent()).hasSize(1);
        verify(users).findAllByRole(Role.USER, pageable);
        verify(users, never()).findAll();
    }

    @Test void adminAccountIsNotExposedThroughUserLookup() {
        when(users.findById(10L)).thenReturn(Optional.of(user(Role.MID_ADMIN)));
        assertThatThrownBy(() -> service.getUser(10L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404 NOT_FOUND");
    }

    @Test void statusCanBeChangedForRegularUser() {
        User user = user(Role.USER);
        when(users.findById(10L)).thenReturn(Optional.of(user));
        when(users.save(user)).thenReturn(user);
        assertThat(service.setBlocked(10L, true).blocked()).isTrue();
        assertThat(service.setBlocked(10L, false).blocked()).isFalse();
        verify(users, org.mockito.Mockito.times(2)).save(user);
    }

    @Test void missingUserCannotBeChanged() {
        when(users.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.setBlocked(99L, true))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404 NOT_FOUND");
        verify(users, never()).save(any());
    }

    private User user(Role role) {
        User user = new User();
        user.setName("Test User"); user.setEmail("test@example.com");
        user.setPhone("9876543210"); user.setPasswordHash("hash"); user.setRole(role);
        return user;
    }
}
