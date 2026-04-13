package com.ftms.dto;

import com.ftms.entity.Player;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class PlayerDto {

    @Data
    public static class Request {
        @NotBlank
        private String firstName;
        @NotBlank
        private String lastName;
        @NotNull
        private Player.Position position;
        @NotNull
        private Integer number;
        private String username;
        private String password;
        private Long teamId;
    }

    @Data
    public static class Response {
        private Long id;
        private String firstName;
        private String lastName;
        private Player.Position position;
        private Integer number;
        private String teamName;
        private Long teamId;
        private String username;

        public static Response from(Player p) {
            Response r = new Response();
            r.id = p.getId();
            r.firstName = p.getFirstName();
            r.lastName = p.getLastName();
            r.position = p.getPosition();
            r.number = p.getNumber();
            r.teamName = p.getTeam() != null ? p.getTeam().getName() : null;
            r.teamId = p.getTeam() != null ? p.getTeam().getId() : null;
            r.username = p.getUser() != null ? p.getUser().getUsername() : null;
            return r;
        }
    }
}
