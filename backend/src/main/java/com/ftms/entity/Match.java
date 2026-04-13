package com.ftms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "matches")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private TournamentGroup group;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_team_id", nullable = false)
    private Team homeTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "away_team_id", nullable = false)
    private Team awayTeam;

    @Builder.Default
    @Column(name = "home_score")
    private Integer homeScore = 0;

    @Builder.Default
    @Column(name = "away_score")
    private Integer awayScore = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Status status = Status.SCHEDULED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Stage stage;

    public enum Status { SCHEDULED, RUNNING, FINISHED }
    public enum Stage { GROUP, ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL }
}
