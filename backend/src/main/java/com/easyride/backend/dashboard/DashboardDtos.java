package com.easyride.backend.dashboard;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record VehicleSummary(
            Long id,
            String name,
            String model,
            String registrationNumber,
            String category,
            String vehicleType,
            String status,
            Long ownerId,
            String ownerName,
            Instant updatedAt
    ) {}

    public record MidAdminDashboardResponse(
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount,
            List<VehicleSummary> recentVehicles
    ) {}

    public record SuperAdminDashboardResponse(
            long userCount,
            long midAdminCount,
            long superAdminCount,
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount,
            List<VehicleSummary> pendingVehicles
    ) {}
}
