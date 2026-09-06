package com.easyride.backend.auth;

import com.easyride.backend.user.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 120) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Pattern(regexp = "[6-9][0-9]{9}", message = "Phone must be a valid 10-digit Indian mobile number") String phone,
            @NotBlank
            @Size(min = 8, max = 72)
            @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).*$",
                    message = "Password must contain upper, lower, number and special character")
            String password,
            @Size(max = 80) String state,
            @Size(max = 80) String city,
            @Size(max = 80) String district) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record UpdateProfileRequest(
            @NotBlank @Email @Size(max = 160) String email,
            @Size(max = 80) String state,
            @Size(max = 80) String city,
            @Size(max = 80) String district,
            @Size(min = 8, max = 72) String password) {}

    public record UserResponse(Long id, String name, String email, String phone,
                               String role, String state, String city, String district) {
        public static UserResponse from(User user) {
            return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhone(),
                    user.getRole().name(), user.getState(), user.getCity(), user.getDistrict());
        }
    }

    public record AuthResponse(String token, UserResponse user) {}
}
