package com.easyride.backend.pricing;

import com.easyride.backend.vehicle.Vehicle;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class PricingService {
    public BigDecimal rideFare(Vehicle vehicle, double distanceKm) {
        requireVehicle(vehicle);
        if (!Double.isFinite(distanceKm) || distanceKm <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Distance must be positive");
        }
        BigDecimal base = nonNegative(vehicle.getBaseFare());
        BigDecimal perKm = nonNegative(vehicle.getPerKm());
        return base.add(perKm.multiply(BigDecimal.valueOf(distanceKm)))
                .setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal rentalFare(Vehicle vehicle, long duration, String rateType) {
        requireVehicle(vehicle);
        if (duration <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duration must be positive");
        }
        if (!"HOURLY".equalsIgnoreCase(rateType) && !"DAILY".equalsIgnoreCase(rateType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rate type must be HOURLY or DAILY");
        }
        BigDecimal rate = "HOURLY".equalsIgnoreCase(rateType) ? vehicle.getPricePerHour() : vehicle.getPricePerDay();
        if (rate == null || rate.signum() < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle pricing is not configured");
        }
        return rate.multiply(BigDecimal.valueOf(duration)).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal nonNegative(BigDecimal value) {
        if (value == null) return BigDecimal.ZERO;
        if (value.signum() < 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle pricing is invalid");
        return value;
    }

    private void requireVehicle(Vehicle vehicle) {
        if (vehicle == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vehicle is required");
    }
}
