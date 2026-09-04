package com.easyride.backend.vehicle;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static com.easyride.backend.vehicle.VehicleDtos.*;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    private final VehicleService service;

    public VehicleController(VehicleService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<List<VehicleResponse>> list(Authentication authentication,
                                                       @RequestParam(defaultValue = "false") boolean all) {
        return ResponseEntity.ok(service.list(authentication.getName(), all));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehicleResponse> get(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(service.get(id, authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<VehicleResponse> create(@Valid @RequestBody CreateVehicleRequest request,
                                                   Authentication authentication) {
        return ResponseEntity.ok(service.create(request, authentication.getName()));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<VehicleResponse> update(@PathVariable Long id,
                                                   @Valid @RequestBody UpdateVehicleRequest request,
                                                   Authentication authentication) {
        return ResponseEntity.ok(service.update(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<VehicleResponse> status(@PathVariable Long id,
                                                   @Valid @RequestBody StatusRequest request,
                                                   Authentication authentication) {
        return ResponseEntity.ok(service.updateStatus(id, request.status(), authentication.getName()));
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<VehicleResponse> availability(@PathVariable Long id,
                                                         @Valid @RequestBody AvailabilityRequest request,
                                                         Authentication authentication) {
        return ResponseEntity.ok(service.updateAvailability(id, request.available(), authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        service.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
