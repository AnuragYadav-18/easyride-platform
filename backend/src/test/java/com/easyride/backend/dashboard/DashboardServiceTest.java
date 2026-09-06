package com.easyride.backend.dashboard;

import com.easyride.backend.booking.BookingRepository;
import com.easyride.backend.driver.DriverRepository;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.VehicleRepository;
import com.easyride.backend.vehicle.VehicleStatus;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class DashboardServiceTest {
    private final UserRepository users = mock(UserRepository.class);
    private final VehicleRepository vehicles = mock(VehicleRepository.class);
    private final DriverRepository drivers = mock(DriverRepository.class);
    private final BookingRepository bookings = mock(BookingRepository.class);
    private final DashboardService service = new DashboardService(users, vehicles, drivers, bookings);

    @Test
    void midAdminUsesOwnerScopedAggregateQueries() {
        User admin = mockUser(10L, Role.MID_ADMIN, "admin@example.com");
        when(users.findByEmailIgnoreCase("admin@example.com")).thenReturn(java.util.Optional.of(admin));
        when(vehicles.countByOwnerId(10L)).thenReturn(4L);
        when(vehicles.countGroupedByStatusForOwner(10L)).thenReturn(List.of(status(VehicleStatus.APPROVED, 3L), status(VehicleStatus.PENDING, 1L)));
        when(drivers.countByOwnerId(10L)).thenReturn(2L);
        when(bookings.countByVehicleOwnerId(10L)).thenReturn(7L);
        when(bookings.sumRevenueByVehicleOwnerId(10L)).thenReturn(new BigDecimal("1250.50"));
        when(vehicles.findTop5ByOwnerIdOrderByUpdatedAtDesc(10L)).thenReturn(List.of());
        when(bookings.findByVehicleOwnerIdOrderByCreatedAtDesc(eq(10L), any())).thenReturn(new org.springframework.data.domain.PageImpl<>(List.of()));

        var result = service.midAdmin("admin@example.com");

        assertEquals(4L, result.vehicleCount());
        assertEquals(3L, result.vehicleStatusCounts().get("approved"));
        assertEquals(1L, result.vehicleStatusCounts().get("pending"));
        assertEquals(0L, result.vehicleStatusCounts().get("rejected"));
        assertEquals(2L, result.driverCount());
        assertEquals(7L, result.bookingCount());
        assertEquals(new BigDecimal("1250.50"), result.revenue());
        assertEquals(0, result.recentVehicles().size());
        assertEquals(0, result.recentBookings().size());
        verify(vehicles, never()).findAll();
        verify(drivers, never()).findAll();
        verify(bookings, never()).findAll();
    }

    @Test
    void superAdminUsesPlatformAggregateQueries() {
        User admin = mockUser(1L, Role.SUPER_ADMIN, "super@example.com");
        when(users.findByEmailIgnoreCase("super@example.com")).thenReturn(java.util.Optional.of(admin));
        when(users.count()).thenReturn(20L);
        when(users.countByRole(Role.MID_ADMIN)).thenReturn(3L);
        when(users.countByRole(Role.SUPER_ADMIN)).thenReturn(1L);
        when(vehicles.count()).thenReturn(8L);
        when(vehicles.countGroupedByStatus()).thenReturn(List.of(status(VehicleStatus.APPROVED, 5L), status(VehicleStatus.PENDING, 2L), status(VehicleStatus.REJECTED, 1L)));
        when(drivers.count()).thenReturn(6L);
        when(bookings.count()).thenReturn(14L);
        when(bookings.sumRevenue()).thenReturn(new BigDecimal("9876.00"));
        when(vehicles.findTop5ByStatusOrderByUpdatedAtDesc(VehicleStatus.PENDING)).thenReturn(List.of());

        var result = service.superAdmin("super@example.com");

        assertEquals(20L, result.userCount());
        assertEquals(3L, result.midAdminCount());
        assertEquals(1L, result.superAdminCount());
        assertEquals(8L, result.vehicleCount());
        assertEquals(5L, result.vehicleStatusCounts().get("approved"));
        assertEquals(6L, result.driverCount());
        assertEquals(14L, result.bookingCount());
        assertEquals(new BigDecimal("9876.00"), result.revenue());
        assertEquals(0, result.pendingVehicles().size());
        verify(vehicles, never()).findAll();
        verify(drivers, never()).findAll();
        verify(bookings, never()).findAll();
    }

    @Test
    void midAdminRejectsNonMidAdmin() {
        User user = mockUser(11L, Role.USER, "user@example.com");
        when(users.findByEmailIgnoreCase("user@example.com")).thenReturn(java.util.Optional.of(user));
        assertThrows(org.springframework.web.server.ResponseStatusException.class, () -> service.midAdmin("user@example.com"));
        verifyNoInteractions(vehicles, drivers, bookings);
    }

    @Test
    void superAdminRejectsNonSuperAdmin() {
        User user = mockUser(11L, Role.MID_ADMIN, "admin@example.com");
        when(users.findByEmailIgnoreCase("admin@example.com")).thenReturn(java.util.Optional.of(user));
        assertThrows(org.springframework.web.server.ResponseStatusException.class, () -> service.superAdmin("admin@example.com"));
        verifyNoInteractions(vehicles, drivers, bookings);
    }

    private User mockUser(Long id, Role role, String email) {
        User user = mock(User.class);
        when(user.getId()).thenReturn(id);
        when(user.getRole()).thenReturn(role);
        when(user.getEmail()).thenReturn(email);
        return user;
    }

    private VehicleRepository.StatusCount status(VehicleStatus status, long count) {
        return new VehicleRepository.StatusCount() {
            public VehicleStatus getStatus() { return status; }
            public long getCount() { return count; }
        };
    }
}
