package com.easyride.backend.user;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.easyride.backend.user.UserDtos.UserSummary;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class UserManagementController {
    private final UserManagementService userManagementService;

    public UserManagementController(UserManagementService userManagementService) {
        this.userManagementService = userManagementService;
    }

    @GetMapping
    public ResponseEntity<List<UserSummary>> list() {
        return ResponseEntity.ok(userManagementService.listUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserSummary> get(@PathVariable Long id) {
        return ResponseEntity.ok(userManagementService.getUser(id));
    }

    @PatchMapping("/{id}/block")
    public ResponseEntity<UserSummary> setBlocked(
            @PathVariable Long id,
            @RequestBody BlockRequest request) {
        return ResponseEntity.ok(userManagementService.setBlocked(id, request.blocked()));
    }

    public record BlockRequest(boolean blocked) {}
}
