package com.easyride.backend.pricing;
import com.easyride.backend.vehicle.Vehicle;import org.junit.jupiter.api.Test;import java.math.BigDecimal;import static org.assertj.core.api.Assertions.assertThat;
class PricingServiceTest{
 private final PricingService service=new PricingService();
 @Test void rideFareIsCalculatedServerSide(){Vehicle v=new Vehicle();v.setBaseFare(new BigDecimal("50"));v.setPerKm(new BigDecimal("12.50"));assertThat(service.rideFare(v,10)).isEqualByComparingTo("175.00");}
 @Test void rentalFareUsesSelectedRate(){Vehicle v=new Vehicle();v.setPricePerHour(new BigDecimal("100"));v.setPricePerDay(new BigDecimal("1000"));assertThat(service.rentalFare(v,3,"HOURLY")).isEqualByComparingTo("300.00");assertThat(service.rentalFare(v,2,"DAILY")).isEqualByComparingTo("2000.00");}
}
