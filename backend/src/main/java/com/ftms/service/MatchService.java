package com.ftms.service;

import com.ftms.dto.MatchDto;
import com.ftms.entity.Match;
import com.ftms.entity.Team;
import com.ftms.entity.Tournament;
import com.ftms.entity.TournamentGroup;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.MatchRepository;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.TournamentGroupRepository;
import com.ftms.repository.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;
    private final TournamentRepository tournamentRepository;
    private final TeamRepository teamRepository;
    private final TournamentGroupRepository groupRepository;

    public List<MatchDto.Response> getByTournament(Long tournamentId) {
        return matchRepository.findByTournamentId(tournamentId)
                .stream().map(MatchDto.Response::from).toList();
    }

    public List<MatchDto.Response> getLive() {
        return matchRepository.findByStatus(Match.Status.RUNNING)
                .stream().map(MatchDto.Response::from).toList();
    }

    public MatchDto.Response getById(Long id) {
        return MatchDto.Response.from(findOrThrow(id));
    }

    @Transactional
    public List<MatchDto.Response> generateMatches(MatchDto.GenerateRequest request) {
        Tournament tournament = tournamentRepository.findById(request.getTournamentId())
                .orElseThrow(() -> new ResourceNotFoundException("Tournament not found: " + request.getTournamentId()));

        validateStageProgression(request.getTournamentId(), request.getStage());

        TournamentGroup group = null;
        if (request.getGroupId() != null) {
            group = groupRepository.findById(request.getGroupId())
                    .orElseThrow(() -> new ResourceNotFoundException("Group not found: " + request.getGroupId()));
        }

        List<MatchDto.Response> created = new ArrayList<>();
        for (long[] pair : request.getTeamPairs()) {
            Team home = teamRepository.findById(pair[0])
                    .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + pair[0]));
            Team away = teamRepository.findById(pair[1])
                    .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + pair[1]));

            Match match = Match.builder()
                    .tournament(tournament)
                    .group(group)
                    .homeTeam(home)
                    .awayTeam(away)
                    .stage(request.getStage())
                    .status(Match.Status.SCHEDULED)
                    .build();
            created.add(MatchDto.Response.from(matchRepository.save(match)));
        }
        if (tournament.getStatus() == Tournament.Status.OPEN) {
            tournament.setStatus(Tournament.Status.IN_PROGRESS);
            tournamentRepository.save(tournament);
        }
        return created;
    }

    @Transactional
    public MatchDto.Response updateStatus(Long matchId, Match.Status newStatus) {
        Match match = findOrThrow(matchId);
        if (match.getStatus() == Match.Status.FINISHED) {
            throw new BusinessException("Cannot change status of a finished match");
        }
        if (newStatus == Match.Status.RUNNING && match.getStatus() != Match.Status.SCHEDULED) {
            throw new BusinessException("Match can only move to RUNNING from SCHEDULED");
        }
        if (newStatus == Match.Status.FINISHED && match.getStatus() != Match.Status.RUNNING) {
            throw new BusinessException("Match can only move to FINISHED from RUNNING");
        }
        match.setStatus(newStatus);
        Match saved = matchRepository.save(match);
        if (newStatus == Match.Status.FINISHED) {
            checkTournamentCompletion(match.getTournament().getId());
        }
        return MatchDto.Response.from(saved);
    }

    @Transactional
    public MatchDto.Response updateScore(Long matchId, MatchDto.ScoreRequest request) {
        Match match = findOrThrow(matchId);
        if (match.getStatus() == Match.Status.FINISHED) {
            throw new BusinessException("Cannot update score of a finished match");
        }
        if (match.getStatus() != Match.Status.RUNNING) {
            throw new BusinessException("Score can only be updated when match is RUNNING");
        }
        match.setHomeScore(request.getHomeScore());
        match.setAwayScore(request.getAwayScore());
        return MatchDto.Response.from(matchRepository.save(match));
    }

    private void validateStageProgression(Long tournamentId, Match.Stage stage) {
        Match.Stage previousStage = getPreviousStage(stage);
        if (previousStage != null) {
            boolean hasUnfinished = matchRepository.existsByTournamentIdAndStageAndStatusNot(
                    tournamentId, previousStage, Match.Status.FINISHED);
            if (hasUnfinished) {
                throw new BusinessException(
                        "Cannot generate " + stage + " matches: " + previousStage + " stage has unfinished matches");
            }
        }
    }

    private Match.Stage getPreviousStage(Match.Stage stage) {
        return switch (stage) {
            case SEMI_FINAL -> Match.Stage.QUARTER_FINAL;
            case FINAL -> Match.Stage.SEMI_FINAL;
            case QUARTER_FINAL -> Match.Stage.ROUND_OF_16;
            case ROUND_OF_16 -> Match.Stage.GROUP;
            default -> null;
        };
    }

    private void checkTournamentCompletion(Long tournamentId) {
        boolean anyNotFinished = matchRepository.findByTournamentId(tournamentId)
                .stream()
                .anyMatch(m -> m.getStatus() != Match.Status.FINISHED);
        if (!anyNotFinished) {
            tournamentRepository.findById(tournamentId).ifPresent(t -> {
                t.setStatus(Tournament.Status.FINISHED);
                tournamentRepository.save(t);
            });
        }
    }

    public Match findOrThrow(Long id) {
        return matchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Match not found: " + id));
    }
}
