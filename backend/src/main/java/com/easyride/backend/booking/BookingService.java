package com.easyride.backend.booking;

import com.easyride.backend.driver.Driver;
import com.easyride.backend.notification.NotificationService;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.Vehicle;
import com.easyride.backend.vehicle.VehicleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.EnumSet;
import java.util.Set;

@Service
public class BookingService {
    private final BookingRepository bookings;
    private final UserRepository users;
    private final VehicleRepository vehicles;
    private final NotificationService notifications;

    public BookingService(BookingRepository bookings, UserRepository users, VehicleRepository vehicles,
                          NotificationService notifications) {
        this.bookings = bookings;
        this.users = users;
        this.vehicles = vehicles;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public Page<BookingResponse> list(String email, Pageable pageable) {
        User actor = actor(email);
        Page<Booking> page;
        if (actor.getRole() == Role.USER) page = bookings.findByUserIdOrderByCreatedAtDesc(actor.getId(), pageable);
        else if (actor.getRole() == Role.MID_ADMIN) page = bookings.findByVehicleOwnerIdOrderByCreatedAtDesc(actor.getId(), pageable);
        else if (actor.getRole() == Role.SUPER_ADMIN) page = bookings.findAllByOrderByCreatedAtDesc(pageable);
        else throw forbidden();
        return page.map(BookingResponse::from);
    }

    @Transactional(readOnly = true)
    public BookingResponse get(Long id, String email) {
        Booking booking = find(id);
        authorize(booking, actor(email));
        return BookingResponse.from(booking);
    }

    @Transactional
    public Booking create(User user, Vehicle vehicle, BookingType type, BigDecimal price) {
        if (user == null || vehicle == null || type == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User, vehicle and booking type are required");
        }
        if (price == null || price.signum() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking price must be zero or greater");
        }
        if (!vehicle.isAvailable()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vehicle is not available");
        }
        Booking booking = new Booking();
        booking.setUser(user);
        booking.setVehicle(vehicle);
        booking.setType(type);
        booking.setTotalPrice(price.setScale(2, java.math.RoundingMode.HALF_UP));
        booking.setStatus(BookingStatus.PENDING);
        Booking saved = bookings.save(booking);
        notifications.create(user.getId(), "BOOKING_CREATED", "Your " + type.name().toLowerCase() + " booking was created.");
        return saved;
    }

    @Transactional
    public BookingResponse transition(Long id, BookingStatus next, String email) {
        if (next == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking status is required");
        Booking booking = find(id);
        User actor = actor(email);
        authorize(booking, actor);
        if (!allowed(booking.getStatus()).contains(next)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Invalid booking status transition: " + booking.getStatus() + " -> " + next);
        }
        if (actor.getRole() == Role.USER && next != BookingStatus.CANCELLED) throw forbidden();
        booking.setStatus(next);
        booking.touch();
        Booking saved = bookings.save(booking);
        String message = switch (next) {
            case CONFIRMED -> "Your booking has been confirmed.";
            case CANCELLED -> "Your booking has been cancelled.";
            case REJECTED -> "Your booking has been rejected.";
            case ONGOING -> "Your booking is now ongoing.";
            case COMPLETED -> "Your booking has been completed.";
            default -> "Your booking status changed.";
        };
        notifications.create(booking.getUser().getId(), "BOOKING_" + next.name(), message);
        return BookingResponse.from(saved);
    }

    private Set<BookingStatus> allowed(BookingStatus status) {
        return switch (status) {
            case PENDING -> EnumSet.of(BookingStatus.CONFIRMED, BookingStatus.CANCELLED, BookingStatus.REJECTED);
            case CONFIRMED -> EnumSet.of(BookingStatus.ONGOING, BookingStatus.CANCELLED);
            case ONGOING -> EnumSet.of(BookingStatus.COMPLETED);
            default -> EnumSet.noneOf(BookingStatus.class);
        };
    }

    private void authorize(Booking booking, User actor) {
        if (actor.getRole() == Role.USER && !booking.getUser().getId().equals(actor.getId())) throw forbidden();
        if (actor.getRole() == Role.MID_ADMIN && !booking.getVehicle().getOwner().getId().equals(actor.getId())) throw forbidden();
        if (actor.getRole() != Role.USER && actor.getRole() != Role.MID_ADMIN && actor.getRole() != Role.SUPER_ADMIN) throw forbidden();
    }

    private User actor(String email) {
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private Booking find(Long id) {
        if (id == null || id < 1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid booking id");
        return bookings.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
    }

    private ResponseStatusException forbidden() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Booking access denied");
    }

    public record BookingResponse(Long id, Long userId, Long vehicleId, Long driverId, String type, String status,
                                  BigDecimal totalPrice, java.time.Instant createdAt, java.time.Instant updatedAt) {
        static BookingResponse from(Booking booking) {
            Driver driver = booking.getDriver();
            return new BookingResponse(booking.getId(), booking.getUser().getId(), booking.getVehicle().getId(),
                    driver == null ? null : driver.getId(), booking.getType().name(), booking.getStatus().name(),
                    booking.getTotalPrice(), booking.getCreatedAt(), booking.getUpdatedAt());
        }
    }
}
