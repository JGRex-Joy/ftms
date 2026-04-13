package com.ftms.repository;

import com.ftms.entity.TournamentGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TournamentGroupRepository extends JpaRepository<TournamentGroup, Long> {
    List<TournamentGroup> findByTournamentId(Long tournamentId);

    @Query("SELECT g FROM TournamentGroup g LEFT JOIN FETCH g.teams WHERE g.tournament.id = :tournamentId")
    List<TournamentGroup> findByTournamentIdWithTeams(@Param("tournamentId") Long tournamentId);
}
