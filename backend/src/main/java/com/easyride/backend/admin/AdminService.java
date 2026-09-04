package com.easyride.backend.admin;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static com.easyride.backend.admin.AdminDtos.CreateMidAdminRequest;
import static com.easyride.backend.admin.AdminDtos.MidAdminResponse;

@Service
public class AdminService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public AdminService(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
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

    public void deleteMidAdmin(Long id) {
        findMidAdmin(id);
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Mid Admin deletion is temporarily disabled until vehicle and driver ownership transfer is implemented"
        );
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
