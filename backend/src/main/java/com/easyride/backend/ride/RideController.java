package com.easyride.backend.ride;

import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/rides")
public class RideController {
    private final RideService service;

    public RideController(RideService s) {
        service = s;
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<RideService.RideResponse> request(@RequestBody RideService.Request r, Authentication a) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.request(a.getName(), r));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public Page<RideService.RideResponse> list(Authentication a,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        }
        return service.list(a.getName(), PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public RideService.RideResponse transition(@PathVariable Long id,
                                                @RequestBody StatusRequest r,
                                                Authentication a) {
        if (r == null || r.status() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status is required");
        }
        return service.transition(id, r.status(), a.getName());
    }

    public record StatusRequest(RideStatus status) {}
}
