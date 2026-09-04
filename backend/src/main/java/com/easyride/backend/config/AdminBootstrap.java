package com.easyride.backend.config;

import com.easyride.backend.user.Role;
import com.easyride.backend.user.User;
import com.easyride.backend.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;
    private final String phone;
    private final String name;

    public AdminBootstrap(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${app.bootstrap.super-admin.email:}") String email,
            @Value("${app.bootstrap.super-admin.password:}") String password,
            @Value("${app.bootstrap.super-admin.phone:}") String phone,
            @Value("${app.bootstrap.super-admin.name:Super Admin}") String name) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.name = name;
    }

    @Override
    public void run(String... args) {
        if (email.isBlank() || password.isBlank() || phone.isBlank()) {
            return;
        }
        String normalizedEmail = email.trim().toLowerCase();
        if (users.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            return;
        }
        if (users.existsByPhone(phone.trim())) {
            return;
        }

        User admin = new User();
        admin.setName(name.trim());
        admin.setEmail(normalizedEmail);
        admin.setPhone(phone.trim());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.SUPER_ADMIN);
        admin.setBlocked(false);
        users.save(admin);
    }
}
