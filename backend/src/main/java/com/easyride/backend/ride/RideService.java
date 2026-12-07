package com.easyride.backend.ride;

import com.easyride.backend.booking.*;
import com.easyride.backend.driver.*;
import com.easyride.backend.notification.NotificationService;
import com.easyride.backend.user.*;
import com.easyride.backend.vehicle.*;
import com.easyride.backend.pricing.PricingService;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;

@Service
public class RideService {
    private final RideRepository rides;
    private final BookingService bookings;
    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final DriverRepository drivers;
    private final PricingService pricing;
    private final NotificationService notifications;

    public RideService(RideRepository rides, BookingService bookings, UserRepository users, VehicleRepository vehicles,
                       DriverRepository drivers, PricingService pricing, NotificationService notifications) {
        this.rides = rides;
        this.bookings = bookings;
        this.users = users;
        this.vehicles = vehicles;
        this.drivers = drivers;
        this.pricing = pricing;
        this.notifications = notifications;
    }

    @Transactional
    public RideResponse request(String email, Request request) {
        User user = actor(email);
        if (request == null || request.vehicleId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vehicle is required");
        }
        String pickup = cleanLocation(request.pickup(), "Pickup");
        String destination = cleanLocation(request.destination(), "Destination");
        if (pickup.equalsIgnoreCase(destination)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Pickup and destination must be different");
        }
        if (request.distanceKm() <= 0 || !Double.isFinite(request.distanceKm())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Distance must be positive");
        }
        if (request.durationMinutes() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duration must be positive");
        }

        Vehicle vehicle = vehicles.findById(request.vehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
        if (!vehicle.isAvailable() || vehicle.getVehicleType() != VehicleType.RIDE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle is unavailable for rides");
        }

        BigDecimal fare = pricing.rideFare(vehicle, request.distanceKm());
        Booking booking = bookings.create(user, vehicle, BookingType.RIDE, fare);

        Ride ride = new Ride();
        ride.setBooking(booking);
        ride.setVehicle(vehicle);
        ride.setPickup(pickup);
        ride.setDestination(destination);
        ride.setDistanceKm(request.distanceKm());
        ride.setDurationMinutes(request.durationMinutes());
        ride.setFare(fare);

        Driver driver = drivers.findFirstByOwnerIdAndAvailableTrueOrderByIdAsc(vehicle.getOwner().getId()).orElse(null);
        if (driver != null) {
            driver.setAvailable(false);
            driver.touch();
            drivers.save(driver);
            ride.setDriver(driver);
            ride.setStatus(RideStatus.CONFIRMED);
            booking.setDriver(driver);
            booking.setStatus(BookingStatus.CONFIRMED);
            notifications.create(user.getId(), "DRIVER_ASSIGNED", "Driver " + driver.getName() + " has been assigned to your ride.");
            notifications.create(user.getId(), "BOOKING_CONFIRMED", "Your ride booking has been confirmed.");
        } else {
            ride.setStatus(RideStatus.REQUESTED);
        }

        return response(rides.save(ride));
    }

    @Transactional
    public RideResponse transition(Long id, RideStatus next, String email) {
        if (id == null || id < 1 || next == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ride id and status are required");
        Ride ride = rides.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ride not found"));
        User actor = actor(email);
        if (actor.getRole() == Role.USER && !ride.getBooking().getUser().getId().equals(actor.getId())) throw forbidden();
        if (actor.getRole() == Role.MID_ADMIN && !ride.getVehicle().getOwner().getId().equals(actor.getId())) throw forbidden();
        if (actor.getRole() != Role.USER && actor.getRole() != Role.MID_ADMIN && actor.getRole() != Role.SUPER_ADMIN) throw forbidden();
        if (!valid(ride.getStatus(), next)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid ride transition");

        ride.setStatus(next);
        if (next == RideStatus.COMPLETED || next == RideStatus.CANCELLED) {
            if (ride.getDriver() != null) {
                ride.getDriver().setAvailable(true);
                ride.getDriver().touch();
                drivers.save(ride.getDriver());
            }
            ride.getBooking().setStatus(next == RideStatus.COMPLETED ? BookingStatus.COMPLETED : BookingStatus.CANCELLED);
            ride.getBooking().touch();
        } else if (next == RideStatus.ONGOING) {
            ride.getBooking().setStatus(BookingStatus.ONGOING);
        } else if (next == RideStatus.CONFIRMED) {
            ride.getBooking().setStatus(BookingStatus.CONFIRMED);
        }
        return response(rides.save(ride));
    }

    @Transactional(readOnly = true)
    public Page<RideResponse> list(String email, Pageable pageable) {
        User actor = actor(email);
        if (actor.getRole() == Role.USER) return rides.findByBookingUserIdOrderByCreatedAtDesc(actor.getId(), pageable).map(this::response);
        if (actor.getRole() == Role.MID_ADMIN) return rides.findByVehicleOwnerIdOrderByCreatedAtDesc(actor.getId(), pageable).map(this::response);
        if (actor.getRole() == Role.SUPER_ADMIN) return rides.findAllByOrderByCreatedAtDesc(pageable).map(this::response);
        throw forbidden();
    }

    private boolean valid(RideStatus status, RideStatus next) {
        return switch (status) {
            case REQUESTED -> next == RideStatus.CONFIRMED || next == RideStatus.CANCELLED;
            case CONFIRMED -> next == RideStatus.ONGOING || next == RideStatus.CANCELLED;
            case ONGOING -> next == RideStatus.COMPLETED;
            default -> false;
        };
    }

    private RideResponse response(Ride ride) {
        return new RideResponse(ride.getId(), ride.getBooking().getId(), ride.getVehicle().getId(),
                ride.getDriver() == null ? null : ride.getDriver().getId(), ride.getPickup(), ride.getDestination(),
                ride.getDistanceKm(), ride.getDurationMinutes(), ride.getFare(), ride.getStatus().name(), ride.getCreatedAt());
    }

    private String cleanLocation(String value, String field) {
        if (value == null || value.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is required");
        String cleaned = value.trim();
        if (cleaned.length() > 255) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is too long");
        return cleaned;
    }

    private User actor(String email) {
        if (email == null || email.isBlank()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found");
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private ResponseStatusException forbidden() { return new ResponseStatusException(HttpStatus.FORBIDDEN, "Ride access denied"); }

    public record Request(Long vehicleId, String pickup, String destination, double distanceKm, int durationMinutes) {}
    public record RideResponse(Long id, Long bookingId, Long vehicleId, Long driverId, String pickup, String destination,
                               double distanceKm, int durationMinutes, BigDecimal fare, String status, java.time.Instant createdAt) {}
}
