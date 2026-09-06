package com.easyride.backend.user;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
class UserRepositoryQueryTest {

    @Autowired
    private UserRepository users;

    @Test
    void findsOnlyMidAdminsInStableIdOrder() {
        User user = user("user@easyride.in", "9000000001", Role.USER);
        User firstAdmin = user("admin1@easyride.in", "9000000002", Role.MID_ADMIN);
        User secondAdmin = user("admin2@easyride.in", "9000000003", Role.MID_ADMIN);

        users.save(user);
        users.save(secondAdmin);
        users.save(firstAdmin);

        var admins = users.findAllByRoleOrderByIdAsc(Role.MID_ADMIN);

        assertEquals(2, admins.size());
        assertEquals(secondAdmin.getId(), admins.get(0).getId());
        assertEquals(firstAdmin.getId(), admins.get(1).getId());
        assertEquals(Role.MID_ADMIN, admins.get(0).getRole());
        assertEquals(Role.MID_ADMIN, admins.get(1).getRole());
    }

    private User user(String email, String phone, Role role) {
        User user = new User();
        user.setName("Test User");
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash("encoded");
        user.setRole(role);
        return user;
    }
}
