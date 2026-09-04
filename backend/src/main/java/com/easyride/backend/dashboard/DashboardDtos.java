package com.easyride.backend.dashboard;

import java.util.Map;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record MidAdminDashboardResponse(
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount
    ) {}

    public record SuperAdminDashboardResponse(
            long userCount,
            long midAdminCount,
            long superAdminCount,
            long vehicleCount,
            Map<String, Long> vehicleStatusCounts,
            long driverCount
    ) {}
}
