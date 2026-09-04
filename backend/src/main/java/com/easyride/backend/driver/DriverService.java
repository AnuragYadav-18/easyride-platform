package com.easyride.backend.driver;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.easyride.backend.driver.DriverDtos.*;

@Service
public class DriverService {
    private final DriverRepository drivers;
    private final UserRepository users;

    public DriverService(DriverRepository drivers, UserRepository users) {
        this.drivers = drivers;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<DriverResponse> list(String email, boolean all) {
        User actor = actor(email);
        return drivers.findAll().stream()
                .filter(driver -> (all && actor.getRole() == Role.SUPER_ADMIN)
                        || driver.getOwner().getId().equals(actor.getId()))
                .map(DriverResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DriverResponse get(Long id, String email) {
        Driver driver = find(id);
        authorize(driver, actor(email));
        return DriverResponse.from(driver);
    }

    @Transactional
    public DriverResponse create(CreateDriverRequest request, String email) {
        User actor = actor(email);
        User owner = resolveOwner(request.ownerId(), actor);
        String phone = request.phone().trim();
        String license = request.licenseNumber().trim().toUpperCase();
        ensureUnique(phone, license, null);

        Driver driver = new Driver();
        driver.setOwner(owner);
        driver.setName(request.name().trim());
        driver.setPhone(phone);
        driver.setLicenseNumber(license);
        if (request.rating() != null) driver.setRating(request.rating());
        return DriverResponse.from(drivers.save(driver));
    }

    @Transactional
    public DriverResponse update(Long id, UpdateDriverRequest request, String email) {
        Driver driver = find(id);
        authorize(driver, actor(email));
        String phone = request.phone().trim();
        String license = request.licenseNumber().trim().toUpperCase();
        ensureUnique(phone, license, id);
        driver.setName(request.name().trim());
        driver.setPhone(phone);
        driver.setLicenseNumber(license);
        driver.touch();
        return DriverResponse.from(drivers.save(driver));
    }

    @Transactional
    public DriverResponse updateAvailability(Long id, boolean available, String email) {
        Driver driver = find(id);
        authorize(driver, actor(email));
        driver.setAvailable(available);
        driver.touch();
        return DriverResponse.from(drivers.save(driver));
    }

    @Transactional
    public void delete(Long id, String email) {
        Driver driver = find(id);
        authorize(driver, actor(email));
        drivers.delete(driver);
    }

    private void ensureUnique(String phone, String license, Long currentId) {
        drivers.findByPhone(phone).ifPresent(existing -> {
            if (!existing.getId().equals(currentId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Driver phone is already in use");
            }
        });
        drivers.findByLicenseNumberIgnoreCase(license).ifPresent(existing -> {
            if (!existing.getId().equals(currentId)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Driver license number is already in use");
            }
        });
    }

    private User resolveOwner(Long ownerId, User actor) {
        if (actor.getRole() == Role.MID_ADMIN) {
            if (ownerId != null && !ownerId.equals(actor.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Mid Admin can only create owned drivers");
            }
            return actor;
        }
        if (actor.getRole() != Role.SUPER_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Driver management requires admin access");
        }
        if (ownerId == null) return actor;
        User owner = users.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Owner not found"));
        if (owner.getRole() == Role.USER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Driver owner must be an admin");
        }
        return owner;
    }

    private void authorize(Driver driver, User actor) {
        if (actor.getRole() != Role.SUPER_ADMIN && !driver.getOwner().getId().equals(actor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this driver");
        }
    }

    private User actor(String email) {
        return users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user not found"));
    }

    private Driver find(Long id) {
        return drivers.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));
    }
}
