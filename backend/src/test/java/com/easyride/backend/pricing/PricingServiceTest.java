package com.easyride.backend.pricing;

import com.easyride.backend.vehicle.Vehicle;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PricingServiceTest {
    private final PricingService service = new PricingService();

    @Test
    void rideFareIsCalculatedServerSide() {
        Vehicle vehicle = new Vehicle();
        vehicle.setBaseFare(new BigDecimal("50"));
        vehicle.setPerKm(new BigDecimal("12.50"));
        assertThat(service.rideFare(vehicle, 10)).isEqualByComparingTo("175.00");
    }

    @Test
    void rentalFareUsesSelectedRate() {
        Vehicle vehicle = new Vehicle();
        vehicle.setPricePerHour(new BigDecimal("100"));
        vehicle.setPricePerDay(new BigDecimal("1000"));
        assertThat(service.rentalFare(vehicle, 3, "HOURLY")).isEqualByComparingTo("300.00");
        assertThat(service.rentalFare(vehicle, 2, "DAILY")).isEqualByComparingTo("2000.00");
    }

    @Test
    void rejectsInvalidDistanceAndRateType() {
        Vehicle vehicle = new Vehicle();
        vehicle.setBaseFare(BigDecimal.TEN);
        vehicle.setPerKm(BigDecimal.ONE);
        assertThatThrownBy(() -> service.rideFare(vehicle, 0))
                .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> service.rentalFare(vehicle, 1, "WEEKLY"))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void rejectsNegativeVehiclePricing() {
        Vehicle vehicle = new Vehicle();
        vehicle.setBaseFare(new BigDecimal("-1"));
        vehicle.setPerKm(BigDecimal.ONE);
        assertThatThrownBy(() -> service.rideFare(vehicle, 2))
                .isInstanceOf(ResponseStatusException.class);
    }
}
