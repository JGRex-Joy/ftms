package com.ftms.dto;

import com.ftms.entity.Match;
import com.ftms.entity.Team;
import com.ftms.entity.TournamentGroup;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

public class GroupDto {

    @Data
    public static class CreateRequest {
        @NotNull
        private Long tournamentId;
        @NotBlank
        private String name;
        private List<Long> teamIds;
    }

    @Data
    public static class AddTeamRequest {
        @NotNull
        private Long teamId;
    }

    @Data
    public static class TeamStanding {
        private Long teamId;
        private String teamName;
        private int played;
        private int won;
        private int drawn;
        private int lost;
        private int goalsFor;
        private int goalsAgainst;
        private int goalDifference;
        private int points;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private Long tournamentId;
        private List<TeamStanding> standings;

        public static Response from(TournamentGroup g, List<Match> groupMatches) {
            Response r = new Response();
            r.id = g.getId();
            r.name = g.getName();
            r.tournamentId = g.getTournament().getId();
            r.standings = computeStandings(g.getTeams(), groupMatches);
            return r;
        }

        private static List<TeamStanding> computeStandings(List<Team> teams, List<Match> matches) {
            return teams.stream().map(team -> {
                TeamStanding ts = new TeamStanding();
                ts.teamId = team.getId();
                ts.teamName = team.getName();

                for (Match m : matches) {
                    if (m.getStatus() != Match.Status.FINISHED) continue;
                    boolean isHome = m.getHomeTeam().getId().equals(team.getId());
                    boolean isAway = m.getAwayTeam().getId().equals(team.getId());
                    if (!isHome && !isAway) continue;

                    ts.played++;
                    int scored = isHome ? m.getHomeScore() : m.getAwayScore();
                    int conceded = isHome ? m.getAwayScore() : m.getHomeScore();
                    ts.goalsFor += scored;
                    ts.goalsAgainst += conceded;

                    if (scored > conceded) { ts.won++; ts.points += 3; }
                    else if (scored == conceded) { ts.drawn++; ts.points += 1; }
                    else { ts.lost++; }
                }
                ts.goalDifference = ts.goalsFor - ts.goalsAgainst;
                return ts;
            }).sorted((a, b) -> {
                if (b.points != a.points) return b.points - a.points;
                if (b.goalDifference != a.goalDifference) return b.goalDifference - a.goalDifference;
                return b.goalsFor - a.goalsFor;
            }).toList();
        }
    }
}
