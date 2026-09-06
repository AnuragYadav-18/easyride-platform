package com.easyride.backend.dashboard;

import java.math.BigDecimal;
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

    public record BookingSummary(
            Long id,
            String type,
            String status,
            BigDecimal totalPrice,
            Long vehicleId,
            String vehicleName,
            Instant createdAt
    ) {}

    public record MidAdminDashboardResponse(
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount,
            long bookingCount,
            BigDecimal revenue,
            List<VehicleSummary> recentVehicles,
            List<BookingSummary> recentBookings
    ) {}

    public record SuperAdminDashboardResponse(
            long userCount,
            long midAdminCount,
            long superAdminCount,
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount,
            long bookingCount,
            BigDecimal revenue,
            List<VehicleSummary> pendingVehicles
    ) {}
}
