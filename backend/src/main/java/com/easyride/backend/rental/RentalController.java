package com.easyride.backend.rental;

import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {
    private final RentalService service;

    public RentalController(RentalService s) {
        service = s;
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<RentalService.RentalResponse> create(@RequestBody RentalService.Request r,
                                                                Authentication a) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(a.getName(), r));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','MID_ADMIN','SUPER_ADMIN')")
    public Page<RentalService.RentalResponse> list(Authentication a,
                                                    @RequestParam(defaultValue = "0") int page,
                                                    @RequestParam(defaultValue = "20") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        }
        return service.list(a.getName(), PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "startDate")));
    }
}
