package com.easyride.backend.driver;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

public final class DriverDtos {
    private DriverDtos() {}

    public record CreateDriverRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Pattern(regexp = "[6-9][0-9]{9}", message = "Phone must be a valid 10-digit Indian mobile number") String phone,
            @NotBlank @Size(min = 4, max = 40) String licenseNumber,
            @DecimalMin("0.00") @DecimalMax("5.00") BigDecimal rating,
            Long ownerId) {}

    public record UpdateDriverRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Pattern(regexp = "[6-9][0-9]{9}", message = "Phone must be a valid 10-digit Indian mobile number") String phone,
            @NotBlank @Size(min = 4, max = 40) String licenseNumber) {}

    public record AvailabilityRequest(boolean available) {}

    public record DriverResponse(
            Long id,
            Long ownerId,
            String name,
            String phone,
            String licenseNumber,
            BigDecimal rating,
            boolean available,
            Instant createdAt,
            Instant updatedAt) {
        public static DriverResponse from(Driver driver) {
            return new DriverResponse(
                    driver.getId(), driver.getOwner().getId(), driver.getName(), driver.getPhone(),
                    driver.getLicenseNumber(), driver.getRating(), driver.isAvailable(),
                    driver.getCreatedAt(), driver.getUpdatedAt());
        }
    }
}
