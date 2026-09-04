package com.easyride.backend.pricing;

import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/pricing")
@PreAuthorize("isAuthenticated()")
public class PricingController {
    private final PricingService pricing; private final VehicleRepository vehicles;
    public PricingController(PricingService p,VehicleRepository v){pricing=p;vehicles=v;}
    public record RidePreview(Long vehicleId,double distanceKm) {}
    public record RentalPreview(Long vehicleId,long duration,String rateType) {}
    public record PreviewResponse(BigDecimal price) {}
    @PostMapping("/preview/ride") public ResponseEntity<PreviewResponse> ride(@RequestBody RidePreview r){return ResponseEntity.ok(new PreviewResponse(pricing.rideFare(vehicle(r.vehicleId()),r.distanceKm())));}
    @PostMapping("/preview/rental") public ResponseEntity<PreviewResponse> rental(@RequestBody RentalPreview r){return ResponseEntity.ok(new PreviewResponse(pricing.rentalFare(vehicle(r.vehicleId()),r.duration(),r.rateType())));}
    private Vehicle vehicle(Long id){if(id==null)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"vehicleId is required");return vehicles.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Vehicle not found"));}
}
