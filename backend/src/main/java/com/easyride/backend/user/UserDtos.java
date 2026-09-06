package com.easyride.backend.user;

import java.time.Instant;

public final class UserDtos {
    private UserDtos() {}

    public record UserSummary(
            Long id,
            String name,
            String email,
            String phone,
            String state,
            String city,
            String district,
            boolean blocked,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static UserSummary from(User user) {
            return new UserSummary(
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    user.getPhone(),
                    user.getState(),
                    user.getCity(),
                    user.getDistrict(),
                    user.isBlocked(),
                    user.getCreatedAt(),
                    user.getUpdatedAt()
            );
        }
    }
}
