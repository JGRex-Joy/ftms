package com.ftms.dto;

import com.ftms.entity.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class AuthDto {

    @Data
    public static class LoginRequest {
        @NotBlank
        private String username;
        @NotBlank
        private String password;
    }

    @Data
    public static class CreateManagerRequest {
        @NotBlank
        private String username;
        @NotBlank
        private String password;
        @NotNull
        private Long teamId;
    }

    @Data
    public static class CreatePlayerAccountRequest {
        @NotBlank
        private String username;
        @NotBlank
        private String password;
        @NotNull
        private Long playerId;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String username;
        private String role;
        private Long teamId;
        private String teamName;

        public AuthResponse(String token, String username, String role, Long teamId, String teamName) {
            this.token = token;
            this.username = username;
            this.role = role;
            this.teamId = teamId;
            this.teamName = teamName;
        }
    }

    @Data
    public static class UserResponse {
        private Long id;
        private String username;
        private User.Role role;
        private Long teamId;
        private String teamName;

        public static UserResponse from(User u) {
            UserResponse r = new UserResponse();
            r.id = u.getId();
            r.username = u.getUsername();
            r.role = u.getRole();
            if (u.getManagedTeam() != null) {
                r.teamId = u.getManagedTeam().getId();
                r.teamName = u.getManagedTeam().getName();
            }
            return r;
        }
    }
}
