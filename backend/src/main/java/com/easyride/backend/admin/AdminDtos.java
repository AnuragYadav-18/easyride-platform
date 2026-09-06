package com.easyride.backend.admin;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AdminDtos {
    private AdminDtos() {
    }

    public record CreateMidAdminRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Pattern(regexp = "[6-9][0-9]{9}") String phone,
            @NotBlank @Size(min = 8, max = 72) @Pattern(
                    regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,72}$",
                    message = "Password must contain upper, lower, number and special character") String password,
            @Size(max = 80) String state,
            @Size(max = 80) String city,
            @Size(max = 80) String district
    ) {
    }

    public record MidAdminResponse(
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
        public static MidAdminResponse from(com.easyride.backend.user.User user) {
            return new MidAdminResponse(
                    user.getId(), user.getName(), user.getEmail(), user.getPhone(),
                    user.getState(), user.getCity(), user.getDistrict(), user.isBlocked(),
                    user.getCreatedAt(), user.getUpdatedAt());
        }
    }
}
