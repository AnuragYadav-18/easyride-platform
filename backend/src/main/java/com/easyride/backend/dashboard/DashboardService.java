package com.easyride.backend.dashboard;

import com.easyride.backend.driver.DriverRepository;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.VehicleRepository;
import com.easyride.backend.vehicle.VehicleStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.EnumMap;
import java.util.Map;

import static com.easyride.backend.dashboard.DashboardDtos.*;

@Service
public class DashboardService {
    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final DriverRepository drivers;

    public DashboardService(UserRepository users, VehicleRepository vehicles, DriverRepository drivers) {
        this.users = users;
        this.vehicles = vehicles;
        this.drivers = drivers;
    }

    @Transactional(readOnly = true)
    public MidAdminDashboardResponse midAdmin(String email) {
        User actor = actor(email);
        requireRole(actor, Role.MID_ADMIN);
        return new MidAdminDashboardResponse(
                vehicles.countByOwnerId(actor.getId()),
                toStatusMap(vehicles.countGroupedByStatusForOwner(actor.getId())),
                drivers.countByOwnerId(actor.getId())
        );
    }

    @Transactional(readOnly = true)
    public SuperAdminDashboardResponse superAdmin() {
        return new SuperAdminDashboardResponse(
                users.count(),
                users.countByRole(Role.MID_ADMIN),
                users.countByRole(Role.SUPER_ADMIN),
                vehicles.count(),
                toStatusMap(vehicles.countGroupedByStatus()),
                drivers.count()
        );
    }

    private Map<String, Long> toStatusMap(java.util.List<VehicleRepository.StatusCount> rows) {
        EnumMap<VehicleStatus, Long> counts = new EnumMap<>(VehicleStatus.class);
        for (VehicleStatus status : VehicleStatus.values()) counts.put(status, 0L);
        for (VehicleRepository.StatusCount row : rows) counts.put(row.getStatus(), row.getCount());
        Map<String, Long> result = new java.util.LinkedHashMap<>();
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
