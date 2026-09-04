package com.easyride.backend.dashboard;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static com.easyride.backend.dashboard.DashboardDtos.*;

@RestController
@RequestMapping("/api")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/midadmin/dashboard")
    @PreAuthorize("hasRole('MID_ADMIN')")
    public ResponseEntity<MidAdminDashboardResponse> midAdmin(Authentication authentication) {
        return ResponseEntity.ok(dashboardService.midAdmin(authentication.getName()));
    }

    @GetMapping("/admin/dashboard")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<SuperAdminDashboardResponse> superAdmin(Authentication authentication) {
        return ResponseEntity.ok(dashboardService.superAdmin(authentication.getName()));
    }
}
