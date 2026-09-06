package com.easyride.backend.pricing;

import com.easyride.backend.vehicle.Vehicle;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class PricingService {
    public BigDecimal rideFare(Vehicle vehicle,double distanceKm){
        if(distanceKm<=0) throw new IllegalArgumentException("Distance must be positive");
        BigDecimal base=vehicle.getBaseFare()==null?BigDecimal.ZERO:vehicle.getBaseFare();
        BigDecimal perKm=vehicle.getPerKm()==null?BigDecimal.ZERO:vehicle.getPerKm();
        return base.add(perKm.multiply(BigDecimal.valueOf(distanceKm))).setScale(2,RoundingMode.HALF_UP);
    }
    public BigDecimal rentalFare(Vehicle vehicle, long duration, String rateType){
        if(duration<=0) throw new IllegalArgumentException("Duration must be positive");
        BigDecimal rate="HOURLY".equalsIgnoreCase(rateType)?vehicle.getPricePerHour():vehicle.getPricePerDay();
        if(rate==null) rate=BigDecimal.ZERO;
        return rate.multiply(BigDecimal.valueOf(duration)).setScale(2,RoundingMode.HALF_UP);
    }
}
