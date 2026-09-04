package com.easyride.backend.vehicle;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.easyride.backend.vehicle.VehicleDtos.*;

@Service
public class VehicleService {
    private final VehicleRepository vehicles;
    private final UserRepository users;

    public VehicleService(VehicleRepository vehicles, UserRepository users) {
        this.vehicles = vehicles;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> list(String email, boolean all) {
        User actor = actor(email);
        if (all && actor.getRole() == Role.SUPER_ADMIN) {
            return vehicles.findAll().stream().map(VehicleResponse::from).toList();
        }
        return vehicles.findAll().stream()
                .filter(v -> v.getOwner().getId().equals(actor.getId()))
                .map(VehicleResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public VehicleResponse get(Long id, String email) {
        Vehicle vehicle = find(id);
        authorize(vehicle, actor(email));
        return VehicleResponse.from(vehicle);
    }

    @Transactional
    public VehicleResponse create(CreateVehicleRequest request, String email) {
        User owner = requireAdmin(actor(email));
        String registration = normalizeRegistration(request.registrationNumber());
        if (vehicles.findByRegistrationNumberIgnoreCase(registration).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration number is already in use");
        }

        Vehicle vehicle = new Vehicle();
        apply(vehicle, request);
        vehicle.setRegistrationNumber(registration);
        vehicle.setOwner(owner);
        // Status and availability are server-controlled. New vehicles always require approval.
        vehicle.setStatus(VehicleStatus.PENDING);
        vehicle.setAvailable(false);
        return VehicleResponse.from(vehicles.save(vehicle));
    }

    @Transactional
    public VehicleResponse update(Long id, UpdateVehicleRequest request, String email) {
        Vehicle vehicle = find(id);
        authorize(vehicle, actor(email));
        String registration = normalizeRegistration(request.registrationNumber());
        vehicles.findByRegistrationNumberIgnoreCase(registration).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration number is already in use");
            }
        });
        apply(vehicle, request);
        vehicle.setRegistrationNumber(registration);
        vehicle.touch();
        return VehicleResponse.from(vehicles.save(vehicle));
    }

    @Transactional
    public VehicleResponse updateStatus(Long id, VehicleStatus status, String email) {
        Vehicle vehicle = find(id);
        User actor = actor(email);
        if (actor.getRole() != Role.SUPER_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Super Admin can change vehicle status");
        }

        vehicle.setStatus(status);
        // Approval is the explicit gate that makes a vehicle available. Rejection/pending always disable it.
        vehicle.setAvailable(status == VehicleStatus.APPROVED);
        vehicle.touch();
        return VehicleResponse.from(vehicles.save(vehicle));
    }

    @Transactional
    public VehicleResponse updateAvailability(Long id, boolean available, String email) {
        Vehicle vehicle = find(id);
        authorize(vehicle, actor(email));
        if (available && vehicle.getStatus() != VehicleStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only approved vehicles can be available");
        }
        vehicle.setAvailable(available);
        vehicle.touch();
        return VehicleResponse.from(vehicles.save(vehicle));
    }

    @Transactional
    public void delete(Long id, String email) {
        Vehicle vehicle = find(id);
        authorize(vehicle, actor(email));
        vehicles.delete(vehicle);
    }

    private User requireAdmin(User actor) {
        if (actor.getRole() != Role.MID_ADMIN && actor.getRole() != Role.SUPER_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vehicle management requires admin access");
        }
        return actor;
    }

    private void authorize(Vehicle vehicle, User actor) {
        if (actor.getRole() != Role.SUPER_ADMIN && !vehicle.getOwner().getId().equals(actor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this vehicle");
        }
    }

    private User actor(String email) {
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private Vehicle find(Long id) {
        return vehicles.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
    }

    private String normalizeRegistration(String value) {
        return value.trim().toUpperCase();
    }

    private void apply(Vehicle v, CreateVehicleRequest r) {
        v.setName(r.name().trim());
        v.setModel(r.model().trim());
        v.setModelYear(r.modelYear());
        v.setCategory(r.category().trim());
        v.setFuel(r.fuel().trim());
        v.setSeats(r.seats());
        v.setTransmission(r.transmission().trim());
        v.setBaseFare(r.baseFare());
        v.setPerKm(r.perKm());
        v.setPricePerDay(r.pricePerDay());
        v.setPricePerHour(r.pricePerHour());
        v.setFeatures(r.features());
        v.setVehicleType(r.vehicleType());
        v.setBadge(r.badge());
        v.setImageUrl(r.imageUrl());
    }

    private void apply(Vehicle v, UpdateVehicleRequest r) {
        v.setName(r.name().trim());
        v.setModel(r.model().trim());
        v.setModelYear(r.modelYear());
        v.setCategory(r.category().trim());
        v.setFuel(r.fuel().trim());
        v.setSeats(r.seats());
        v.setTransmission(r.transmission().trim());
        v.setBaseFare(r.baseFare());
        v.setPerKm(r.perKm());
        v.setPricePerDay(r.pricePerDay());
        v.setPricePerHour(r.pricePerHour());
        v.setFeatures(r.features());
        v.setVehicleType(r.vehicleType());
        v.setBadge(r.badge());
        v.setImageUrl(r.imageUrl());
    }
}
