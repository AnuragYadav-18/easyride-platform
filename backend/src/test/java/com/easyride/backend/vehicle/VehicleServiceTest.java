package com.easyride.backend.vehicle;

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

import static com.easyride.backend.vehicle.VehicleDtos.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VehicleServiceTest {
    @Mock VehicleRepository vehicles;
    @Mock UserRepository users;
    private VehicleService service;
    private User midAdmin;
    private User otherAdmin;

    @BeforeEach
    void setUp() {
        service = new VehicleService(vehicles, users);
        midAdmin = user("mid@example.com", 1L, Role.MID_ADMIN);
        otherAdmin = user("other@example.com", 2L, Role.MID_ADMIN);
    }

    @Test
    void midAdminCannotReadAnotherOwnersVehicle() {
        Vehicle vehicle = vehicle(otherAdmin);
        when(vehicles.findById(10L)).thenReturn(Optional.of(vehicle));
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));

        assertThatThrownBy(() -> service.get(10L, "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("You do not own this vehicle");
    }

    @Test
    void midAdminCannotCreateForAnotherOwner() {
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));
        CreateVehicleRequest request = request(2L, "KA01AB1234");

        assertThatThrownBy(() -> service.create(request, "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("only create owned vehicles");
        verifyNoInteractions(vehicles);
    }

    @Test
    void unapprovedVehicleCannotBeMadeAvailable() {
        Vehicle vehicle = vehicle(midAdmin);
        vehicle.setStatus(VehicleStatus.PENDING);
        when(vehicles.findById(10L)).thenReturn(Optional.of(vehicle));
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));

        assertThatThrownBy(() -> service.updateAvailability(10L, true, "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Only approved vehicles can be available");
    }

    @Test
    void duplicateRegistrationIsRejected() {
        when(users.findByEmailIgnoreCase("mid@example.com")).thenReturn(Optional.of(midAdmin));
        when(vehicles.findByRegistrationNumberIgnoreCase("KA01AB1234")).thenReturn(Optional.of(vehicle(otherAdmin)));

        assertThatThrownBy(() -> service.create(request(null, "ka01ab1234"), "mid@example.com"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Registration number is already in use");
    }

    private Vehicle vehicle(User owner) {
        Vehicle v = new Vehicle();
        try {
            var field = Vehicle.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(v, 10L);
        } catch (ReflectiveOperationException e) { throw new AssertionError(e); }
        v.setOwner(owner);
        v.setName("Toyota"); v.setModel("Innova"); v.setModelYear(2025); v.setCategory("SUV"); v.setFuel("Diesel");
        v.setSeats(7); v.setTransmission("Automatic"); v.setRegistrationNumber("KA01AB1234");
        return v;
    }

    private CreateVehicleRequest request(Long ownerId, String registration) {
        return new CreateVehicleRequest("Toyota", "Innova", 2025, "SUV", "Diesel", 7, "Automatic", registration,
                null, null, null, null, null, VehicleType.RIDE, null, null, ownerId);
    }

    private User user(String email, Long id, Role role) {
        User u = new User();
        try {
            var field = User.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(u, id);
        } catch (ReflectiveOperationException e) { throw new AssertionError(e); }
        u.setName(role.name()); u.setEmail(email); u.setPhone("9000000000"); u.setPasswordHash("encoded"); u.setRole(role);
        return u;
    }
}
