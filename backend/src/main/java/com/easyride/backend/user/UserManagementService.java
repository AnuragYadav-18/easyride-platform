package com.easyride.backend.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import static com.easyride.backend.user.UserDtos.UserSummary;

@Service
public class UserManagementService {
    private final UserRepository users;

    public UserManagementService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public Page<UserSummary> listUsers(Pageable pageable) {
        return users.findAllByRole(Role.USER, pageable)
                .map(UserSummary::from);
    }

    @Transactional(readOnly = true)
    public UserSummary getUser(Long id) {
        return UserSummary.from(findUser(id));
    }

    @Transactional
    public UserSummary setBlocked(Long id, boolean blocked) {
        User user = findUser(id);
        user.setBlocked(blocked);
        user.touch();
        return UserSummary.from(users.save(user));
    }

    private User findUser(Long id) {
        User user = users.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.USER) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return user;
    }
}
