package com.ftms.repository;

import com.ftms.entity.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByTournamentId(Long tournamentId);
    List<Match> findByStatus(Match.Status status);
    List<Match> findByGroupId(Long groupId);
    boolean existsByTournamentIdAndStageAndStatusNot(Long tournamentId, Match.Stage stage, Match.Status status);
}
