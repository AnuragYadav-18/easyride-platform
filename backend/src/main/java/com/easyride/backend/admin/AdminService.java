package com.easyride.backend.admin;

import com.easyride.backend.driver.DriverRepository;
import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import com.easyride.backend.vehicle.VehicleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.easyride.backend.admin.AdminDtos.CreateMidAdminRequest;
import static com.easyride.backend.admin.AdminDtos.MidAdminResponse;

@Service
public class AdminService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final VehicleRepository vehicles;
    private final DriverRepository drivers;

    public AdminService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            VehicleRepository vehicles,
            DriverRepository drivers) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.vehicles = vehicles;
        this.drivers = drivers;
    }

    public List<MidAdminResponse> listMidAdmins() {
        return users.findAllByRoleOrderByIdAsc(Role.MID_ADMIN).stream()
                .map(MidAdminResponse::from)
                .toList();
    }

    public MidAdminResponse createMidAdmin(CreateMidAdminRequest request) {
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();

        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already in use");
        }
        if (users.existsByPhone(phone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mobile number is already in use");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.MID_ADMIN);
        user.setState(request.state());
        user.setCity(request.city());
        user.setDistrict(request.district());
        user.setBlocked(false);

        return MidAdminResponse.from(users.save(user));
    }

    public MidAdminResponse setMidAdminBlocked(Long id, boolean blocked) {
        User user = findMidAdmin(id);
        user.setBlocked(blocked);
        user.touch();
        return MidAdminResponse.from(users.save(user));
    }

    @Transactional
    public void deleteMidAdmin(Long id, String superAdminEmail) {
        User midAdmin = findMidAdmin(id);
        User superAdmin = users.findByEmailIgnoreCase(superAdminEmail.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Super Admin account not found"));

        if (superAdmin.getRole() != Role.SUPER_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Super Admin account required");
        }
        if (superAdmin.getId().equals(midAdmin.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A Super Admin cannot be deleted as a Mid Admin");
        }

        vehicles.transferOwnership(midAdmin.getId(), superAdmin.getId());
        drivers.transferOwnership(midAdmin.getId(), superAdmin.getId());
        users.delete(midAdmin);
    }

    private User findMidAdmin(Long id) {
        User user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mid Admin not found"));
        if (user.getRole() != Role.MID_ADMIN) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Mid Admin not found");
        }
        return user;
    }
}
