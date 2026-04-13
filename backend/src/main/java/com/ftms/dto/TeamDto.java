package com.ftms.dto;

import com.ftms.entity.Team;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class TeamDto {

    @Data
    public static class Request {
        @NotBlank
        private String name;
        private String city;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private String city;
        private Long managerId;
        private String managerUsername;
        private int playerCount;

        public static Response from(Team t) {
            Response r = new Response();
            r.id = t.getId();
            r.name = t.getName();
            r.city = t.getCity();
            r.managerUsername = t.getManager() != null ? t.getManager().getUsername() : null;
            r.managerId = t.getManager() != null ? t.getManager().getId() : null;
            r.playerCount = t.getPlayers().size();
            return r;
        }
    }
}
