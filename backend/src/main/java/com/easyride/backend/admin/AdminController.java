package com.easyride.backend.admin;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.easyride.backend.admin.AdminDtos.CreateMidAdminRequest;
import static com.easyride.backend.admin.AdminDtos.MidAdminResponse;

@RestController
@RequestMapping("/api/admin/mid-admins")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    public ResponseEntity<List<MidAdminResponse>> list() {
        return ResponseEntity.ok(adminService.listMidAdmins());
    }

    @PostMapping
    public ResponseEntity<MidAdminResponse> create(@Valid @RequestBody CreateMidAdminRequest request) {
        return ResponseEntity.ok(adminService.createMidAdmin(request));
    }

    @PatchMapping("/{id}/block")
    public ResponseEntity<MidAdminResponse> setBlocked(
            @PathVariable Long id,
            @RequestBody BlockRequest request) {
        return ResponseEntity.ok(adminService.setMidAdminBlocked(id, request.blocked()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        adminService.deleteMidAdmin(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    public record BlockRequest(boolean blocked) {
    }
}
