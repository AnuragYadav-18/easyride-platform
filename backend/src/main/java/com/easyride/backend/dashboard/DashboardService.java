package com.easyride.backend.dashboard;

import com.easyride.backend.booking.Booking;
import com.easyride.backend.booking.BookingRepository;
import com.easyride.backend.driver.DriverRepository;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import com.easyride.backend.vehicle.VehicleStatus;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static com.easyride.backend.dashboard.DashboardDtos.*;

@Service
public class DashboardService {
    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final DriverRepository drivers;
    private final BookingRepository bookings;

    public DashboardService(UserRepository users, VehicleRepository vehicles, DriverRepository drivers,
                            BookingRepository bookings) {
        this.users = users;
        this.vehicles = vehicles;
        this.drivers = drivers;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public MidAdminDashboardResponse midAdmin(String email) {
        User actor = actor(email);
        requireRole(actor, Role.MID_ADMIN);

        return new MidAdminDashboardResponse(
                vehicles.countByOwnerId(actor.getId()),
                toStatusMap(vehicles.countGroupedByStatusForOwner(actor.getId())),
                drivers.countByOwnerId(actor.getId()),
                bookings.countByVehicleOwnerId(actor.getId()),
                safeRevenue(bookings.sumRevenueByVehicleOwnerId(actor.getId())),
                summarize(vehicles.findTop5ByOwnerIdOrderByUpdatedAtDesc(actor.getId())),
                summarizeBookings(bookings.findByVehicleOwnerIdOrderByCreatedAtDesc(actor.getId(), PageRequest.of(0, 5)).getContent())
        );
    }

    @Transactional(readOnly = true)
    public SuperAdminDashboardResponse superAdmin(String email) {
        User actor = actor(email);
        requireRole(actor, Role.SUPER_ADMIN);

        return new SuperAdminDashboardResponse(
                users.count(),
                users.countByRole(Role.MID_ADMIN),
                users.countByRole(Role.SUPER_ADMIN),
                vehicles.count(),
                toStatusMap(vehicles.countGroupedByStatus()),
                drivers.count(),
                bookings.count(),
                safeRevenue(bookings.sumRevenue()),
                summarize(vehicles.findTop5ByStatusOrderByUpdatedAtDesc(VehicleStatus.PENDING))
        );
    }

    private List<VehicleSummary> summarize(List<Vehicle> source) {
        List<VehicleSummary> result = new ArrayList<>(source.size());
        for (Vehicle vehicle : source) {
            User owner = vehicle.getOwner();
            result.add(new VehicleSummary(
                    vehicle.getId(),
                    vehicle.getName(),
                    vehicle.getModel(),
                    vehicle.getRegistrationNumber(),
                    vehicle.getCategory(),
                    vehicle.getVehicleType().name().toLowerCase(),
                    vehicle.getStatus().name().toLowerCase(),
                    owner.getId(),
                    owner.getName(),
                    vehicle.getUpdatedAt()
            ));
        }
        return result;
    }

    private List<BookingSummary> summarizeBookings(List<Booking> source) {
        List<BookingSummary> result = new ArrayList<>(source.size());
        for (Booking booking : source) {
            Vehicle vehicle = booking.getVehicle();
            result.add(new BookingSummary(
                    booking.getId(),
                    booking.getType().name().toLowerCase(),
                    booking.getStatus().name().toLowerCase(),
                    booking.getTotalPrice(),
                    vehicle.getId(),
                    vehicle.getName(),
                    booking.getCreatedAt()
            ));
        }
        return result;
    }

    private BigDecimal safeRevenue(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private Map<String, Long> toStatusMap(List<VehicleRepository.StatusCount> rows) {
        EnumMap<VehicleStatus, Long> counts = new EnumMap<>(VehicleStatus.class);
        for (VehicleStatus status : VehicleStatus.values()) counts.put(status, 0L);
        for (VehicleRepository.StatusCount row : rows) counts.put(row.getStatus(), row.getCount());
        Map<String, Long> result = new LinkedHashMap<>();
        counts.forEach((status, count) -> result.put(status.name().toLowerCase(), count));
        return result;
    }

    private User actor(String email) {
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private void requireRole(User actor, Role required) {
        if (actor.getRole() != required) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Dashboard access denied");
        }
    }
}
