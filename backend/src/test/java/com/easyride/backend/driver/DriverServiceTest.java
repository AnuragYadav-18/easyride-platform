package com.easyride.backend.driver;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static com.easyride.backend.driver.DriverDtos.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DriverServiceTest {
    @Mock DriverRepository drivers;
    @Mock UserRepository users;
    private DriverService service;
    private User midAdmin;
    private User otherAdmin;

    @BeforeEach
    void setUp() {
        service = new DriverService(drivers, users);
        midAdmin = user("mid@example.com", 1L, Role.MID_ADMIN);
        otherAdmin = user("other@example.com", 2L, Role.MID_ADMIN);
    }

    @Test
    void midAdminCannotReadAnotherOwnersDriver() {
        when(drivers.findById(10L)).thenReturn(Optional.of(driver(otherAdmin)));
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));

        assertThatThrownBy(() -> service.get(10L, "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("You do not own this driver");
    }

    @Test
    void createAlwaysUsesAuthenticatedAdminAsOwner() {
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));
        when(drivers.findByPhone("9000000000")).thenReturn(Optional.empty());
        when(drivers.findByLicenseNumberIgnoreCase("DL1234")).thenReturn(Optional.empty());

        Driver saved = driver(midAdmin);
        when(drivers.save(any(Driver.class))).thenReturn(saved);

        DriverResponse response = service.create(request("DL1234"), "mid@example.com");

        assertThat(response.ownerId()).isEqualTo(1L);
        verify(drivers).save(argThat(d -> d.getOwner() == midAdmin));
    }

    @Test
    void duplicatePhoneIsRejected() {
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));
        when(drivers.findByPhone("9000000000")).thenReturn(Optional.of(driver(otherAdmin)));

        assertThatThrownBy(() -> service.create(request("DL1234"), "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Driver phone is already in use");
    }

    @Test
    void duplicateLicenseIsRejected() {
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));
        when(drivers.findByLicenseNumberIgnoreCase("DL1234")).thenReturn(Optional.of(driver(otherAdmin)));
        when(drivers.findByPhone("9000000000")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.create(request("dl1234"), "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Driver license number is already in use");
    }

    @Test
    void updateAvailabilityRequiresOwnership() {
        when(drivers.findById(10L)).thenReturn(Optional.of(driver(otherAdmin)));
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));

        assertThatThrownBy(() -> service.updateAvailability(10L, false, "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("You do not own this driver");
    }

    private Driver driver(User owner) {
        Driver d = new Driver();
        try {
            var field = Driver.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(d, 10L);
        } catch (ReflectiveOperationException e) { throw new AssertionError(e); }
        d.setOwner(owner);
        d.setName("Driver");
        d.setPhone("9000000000");
        d.setLicenseNumber("DL1234");
        return d;
    }

    private CreateDriverRequest request(String license) {
        return new CreateDriverRequest("Driver", "9000000000", license);
    }

    private User user(String email, Long id, Role role) {
        User u = new User();
        try {
            var field = User.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(u, id);
        } catch (ReflectiveOperationException e) { throw new AssertionError(e); }
        u.setName(role.name());
        u.setEmail(email);
        u.setPhone("9000000000");
        u.setPasswordHash("encoded");
        u.setRole(role);
        return u;
    }
}
