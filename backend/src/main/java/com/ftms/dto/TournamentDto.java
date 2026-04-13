package com.ftms.dto;

import com.ftms.entity.Tournament;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

public class TournamentDto {

    @Data
    public static class Request {
        @NotBlank
        private String name;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private Tournament.Status status;

        public static Response from(Tournament t) {
            Response r = new Response();
            r.id = t.getId();
            r.name = t.getName();
            r.status = t.getStatus();
            return r;
        }
    }
}
