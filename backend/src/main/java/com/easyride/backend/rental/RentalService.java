package com.easyride.backend.rental;

import com.easyride.backend.booking.*;
import com.easyride.backend.notification.NotificationService;
import com.easyride.backend.user.*;
import com.easyride.backend.vehicle.*;
import com.easyride.backend.pricing.PricingService;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.math.BigDecimal;

@Service
public class RentalService {
    private final RentalRepository rentals;
    private final BookingService bookings;
    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final PricingService pricing;
    private final NotificationService notifications;

    public RentalService(RentalRepository rentals, BookingService bookings, UserRepository users,
                         VehicleRepository vehicles, PricingService pricing, NotificationService notifications) {
        this.rentals = rentals;
        this.bookings = bookings;
        this.users = users;
        this.vehicles = vehicles;
        this.pricing = pricing;
        this.notifications = notifications;
    }

    @Transactional
    public RentalResponse create(String email, Request request) {
        User user = actor(email);
        if (request == null || request.vehicleId() == null || request.startDate() == null || request.endDate() == null || request.rateType() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vehicle, dates and rate type are required");
        }
        if (!request.endDate().isAfter(request.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "endDate must be after startDate");
        }
        Vehicle vehicle = vehicles.findById(request.vehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
        if (!vehicle.isAvailable() || vehicle.getVehicleType() != VehicleType.RENTAL) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle is unavailable for rental");
        }
        if (rentals.existsByVehicleIdAndStartDateLessThanAndEndDateGreaterThan(vehicle.getId(), request.endDate(), request.startDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle is already booked for the selected range");
        }

        Duration durationBetween = Duration.between(request.startDate(), request.endDate());
        long duration = request.rateType() == RateType.HOURLY
                ? Math.max(1, (long) Math.ceil(durationBetween.toMinutes() / 60.0))
                : Math.max(1, (long) Math.ceil(durationBetween.toHours() / 24.0));
        BigDecimal price = pricing.rentalFare(vehicle, duration, request.rateType().name());

        Booking booking = bookings.create(user, vehicle, BookingType.RENTAL, price);
        booking.setStatus(BookingStatus.CONFIRMED);
        booking.touch();

        Rental rental = new Rental();
        rental.setBooking(booking);
        rental.setVehicle(vehicle);
        rental.setStartDate(request.startDate());
        rental.setEndDate(request.endDate());
        rental.setDuration(duration);
        rental.setRateType(request.rateType());
        rental.setPrice(price);
        Rental saved = rentals.save(rental);
        notifications.create(user.getId(), "BOOKING_CONFIRMED", "Your rental booking has been confirmed.");
        return response(saved);
    }

    @Transactional(readOnly = true)
    public Page<RentalResponse> list(String email, Pageable pageable) {
        User actor = actor(email);
        if (actor.getRole() == Role.USER) return rentals.findByBookingUserIdOrderByStartDateDesc(actor.getId(), pageable).map(this::response);
        if (actor.getRole() == Role.MID_ADMIN) return rentals.findByVehicleOwnerIdOrderByStartDateDesc(actor.getId(), pageable).map(this::response);
        if (actor.getRole() == Role.SUPER_ADMIN) return rentals.findAllByOrderByStartDateDesc(pageable).map(this::response);
        throw forbidden();
    }

    private RentalResponse response(Rental rental) {
        return new RentalResponse(rental.getId(), rental.getBooking().getId(), rental.getVehicle().getId(),
                rental.getStartDate(), rental.getEndDate(), rental.getDuration(), rental.getRateType().name(), rental.getPrice());
    }

    private User actor(String email) {
        if (email == null || email.isBlank()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found");
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Rental access denied");
    }

    public record Request(Long vehicleId, Instant startDate, Instant endDate, RateType rateType) {}
    public record RentalResponse(Long id, Long bookingId, Long vehicleId, Instant startDate, Instant endDate,
                                 long duration, String rateType, BigDecimal price) {}
}
