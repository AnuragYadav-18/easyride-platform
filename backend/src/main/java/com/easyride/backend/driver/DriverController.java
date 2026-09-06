package com.easyride.backend.driver;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.easyride.backend.driver.DriverDtos.*;

@RestController
@RequestMapping("/api/drivers")
@PreAuthorize("hasAnyRole('MID_ADMIN', 'SUPER_ADMIN')")
public class DriverController {
    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping
    public ResponseEntity<List<DriverResponse>> list(
            @RequestParam(defaultValue = "false") boolean all,
            Authentication authentication) {
        return ResponseEntity.ok(driverService.list(authentication.getName(), all));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DriverResponse> get(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(driverService.get(id, authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<DriverResponse> create(
            @Valid @RequestBody CreateDriverRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(driverService.create(request, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DriverResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDriverRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(driverService.update(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<DriverResponse> availability(
            @PathVariable Long id,
            @Valid @RequestBody AvailabilityRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(driverService.updateAvailability(id, request.available(), authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        driverService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
