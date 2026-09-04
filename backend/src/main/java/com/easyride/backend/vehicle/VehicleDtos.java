package com.easyride.backend.vehicle;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

public final class VehicleDtos {
    private VehicleDtos() {}

    public record CreateVehicleRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 120) String model,
            @NotNull @Min(1900) @Max(2100) Integer modelYear,
            @NotBlank @Size(max = 60) String category,
            @NotBlank @Size(max = 40) String fuel,
            @NotNull @Min(1) @Max(100) Integer seats,
            @NotBlank @Size(max = 40) String transmission,
            @NotBlank @Size(max = 30) String registrationNumber,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal baseFare,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal perKm,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal pricePerDay,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal pricePerHour,
            @Size(max = 1000) String features,
            @NotNull VehicleType vehicleType,
            @Size(max = 60) String badge,
            @Size(max = 500) String imageUrl) {}

    public record UpdateVehicleRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 120) String model,
            @NotNull @Min(1900) @Max(2100) Integer modelYear,
            @NotBlank @Size(max = 60) String category,
            @NotBlank @Size(max = 40) String fuel,
            @NotNull @Min(1) @Max(100) Integer seats,
            @NotBlank @Size(max = 40) String transmission,
            @NotBlank @Size(max = 30) String registrationNumber,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal baseFare,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal perKm,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal pricePerDay,
            @DecimalMin("0.00") @DecimalMax("9999999999.99") BigDecimal pricePerHour,
            @Size(max = 1000) String features,
            @NotNull VehicleType vehicleType,
            @Size(max = 60) String badge,
            @Size(max = 500) String imageUrl) {}

    public record StatusRequest(@NotNull VehicleStatus status) {}
    public record AvailabilityRequest(boolean available) {}

    public record VehicleResponse(
            Long id, Long ownerId, String ownerName, String name, String model, Integer modelYear,
            String category, String fuel, Integer seats, String transmission,
            String registrationNumber, BigDecimal baseFare, BigDecimal perKm,
            BigDecimal pricePerDay, BigDecimal pricePerHour, String features,
            VehicleType vehicleType, VehicleStatus status, boolean available,
            BigDecimal rating, Integer reviewCount, String badge, String imageUrl,
            Instant createdAt, Instant updatedAt) {
        public static VehicleResponse from(Vehicle v) {
            return new VehicleResponse(v.getId(), v.getOwner().getId(), v.getOwner().getName(), v.getName(), v.getModel(), v.getModelYear(),
                    v.getCategory(), v.getFuel(), v.getSeats(), v.getTransmission(), v.getRegistrationNumber(),
                    v.getBaseFare(), v.getPerKm(), v.getPricePerDay(), v.getPricePerHour(), v.getFeatures(),
                    v.getVehicleType(), v.getStatus(), v.isAvailable(), v.getRating(), v.getReviewCount(),
                    v.getBadge(), v.getImageUrl(), v.getCreatedAt(), v.getUpdatedAt());
        }
    }
}
