package com.ftms.dto;

import com.ftms.entity.Match;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

public class MatchDto {

    @Data
    public static class GenerateRequest {
        @NotNull
        private Long tournamentId;
        @NotNull
        private Match.Stage stage;
        @NotNull
        private List<long[]> teamPairs;
        private Long groupId;
    }

    @Data
    public static class ScoreRequest {
        @NotNull
        private Integer homeScore;
        @NotNull
        private Integer awayScore;
    }

    @Data
    public static class StatusRequest {
        @NotNull
        private Match.Status status;
    }

    @Data
    public static class Response {
        private Long id;
        private Long tournamentId;
        private Long groupId;
        private String groupName;
        private Long homeTeamId;
        private String homeTeam;
        private Long awayTeamId;
        private String awayTeam;
        private Integer homeScore;
        private Integer awayScore;
        private Match.Status status;
        private Match.Stage stage;

        public static Response from(Match m) {
            Response r = new Response();
            r.id = m.getId();
            r.tournamentId = m.getTournament().getId();
            if (m.getGroup() != null) {
                r.groupId = m.getGroup().getId();
                r.groupName = m.getGroup().getName();
            }
            r.homeTeamId = m.getHomeTeam().getId();
            r.homeTeam = m.getHomeTeam().getName();
            r.awayTeamId = m.getAwayTeam().getId();
            r.awayTeam = m.getAwayTeam().getName();
            r.homeScore = m.getHomeScore();
            r.awayScore = m.getAwayScore();
            r.status = m.getStatus();
            r.stage = m.getStage();
            return r;
        }
    }
}
