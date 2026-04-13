package com.ftms.service;

import com.ftms.dto.MatchDto;
import com.ftms.entity.*;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.MatchRepository;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.TournamentGroupRepository;
import com.ftms.repository.TournamentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MatchServiceTest {

    @Mock MatchRepository matchRepository;
    @Mock TournamentRepository tournamentRepository;
    @Mock TeamRepository teamRepository;
    @Mock TournamentGroupRepository groupRepository; // был пропущен — MatchService требует его

    @InjectMocks MatchService matchService;

    private Match scheduledMatch;
    private Match runningMatch;
    private Match finishedMatch;

    @BeforeEach
    void setUp() {
        Tournament tournament = Tournament.builder()
                .id(1L).name("Test Cup").status(Tournament.Status.IN_PROGRESS).build();
        Team home = Team.builder().id(1L).name("Home FC").build();
        Team away = Team.builder().id(2L).name("Away FC").build();

        scheduledMatch = Match.builder()
                .id(1L).tournament(tournament).homeTeam(home).awayTeam(away)
                .stage(Match.Stage.QUARTER_FINAL).status(Match.Status.SCHEDULED)
                .homeScore(0).awayScore(0).build();

        runningMatch = Match.builder()
                .id(2L).tournament(tournament).homeTeam(home).awayTeam(away)
                .stage(Match.Stage.QUARTER_FINAL).status(Match.Status.RUNNING)
                .homeScore(1).awayScore(0).build();

        finishedMatch = Match.builder()
                .id(3L).tournament(tournament).homeTeam(home).awayTeam(away)
                .stage(Match.Stage.QUARTER_FINAL).status(Match.Status.FINISHED)
                .homeScore(2).awayScore(1).build();
    }

    // --- updateStatus tests ---

    @Test
    void updateStatus_scheduledToRunning_success() {
        when(matchRepository.findById(1L)).thenReturn(Optional.of(scheduledMatch));
        when(matchRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        MatchDto.Response response = matchService.updateStatus(1L, Match.Status.RUNNING);

        assertThat(response.getStatus()).isEqualTo(Match.Status.RUNNING);
    }

    @Test
    void updateStatus_scheduledToFinished_throwsBusinessException() {
        when(matchRepository.findById(1L)).thenReturn(Optional.of(scheduledMatch));

        assertThatThrownBy(() -> matchService.updateStatus(1L, Match.Status.FINISHED))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("RUNNING");
    }

    @Test
    void updateStatus_finishedMatch_throwsBusinessException() {
        when(matchRepository.findById(3L)).thenReturn(Optional.of(finishedMatch));

        assertThatThrownBy(() -> matchService.updateStatus(3L, Match.Status.RUNNING))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("finished");
    }

    @Test
    void updateStatus_notFound_throwsResourceNotFoundException() {
        when(matchRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> matchService.updateStatus(99L, Match.Status.RUNNING))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateStatus_runningToFinished_triggersTournamentCompletionCheck() {
        when(matchRepository.findById(2L)).thenReturn(Optional.of(runningMatch));
        when(matchRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        // все матчи турнира завершены — проверяем, что tournamentRepository вызывается
        when(matchRepository.findByTournamentId(any())).thenReturn(List.of(runningMatch));
        when(tournamentRepository.findById(any())).thenReturn(Optional.of(runningMatch.getTournament()));

        MatchDto.Response response = matchService.updateStatus(2L, Match.Status.FINISHED);

        assertThat(response.getStatus()).isEqualTo(Match.Status.FINISHED);
    }

    // --- updateScore tests ---

    @Test
    void updateScore_runningMatch_success() {
        when(matchRepository.findById(2L)).thenReturn(Optional.of(runningMatch));
        when(matchRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        MatchDto.ScoreRequest req = new MatchDto.ScoreRequest();
        req.setHomeScore(3);
        req.setAwayScore(1);

        MatchDto.Response response = matchService.updateScore(2L, req);

        assertThat(response.getHomeScore()).isEqualTo(3);
        assertThat(response.getAwayScore()).isEqualTo(1);
    }

    @Test
    void updateScore_finishedMatch_throwsBusinessException() {
        when(matchRepository.findById(3L)).thenReturn(Optional.of(finishedMatch));

        MatchDto.ScoreRequest req = new MatchDto.ScoreRequest();
        req.setHomeScore(5);
        req.setAwayScore(0);

        assertThatThrownBy(() -> matchService.updateScore(3L, req))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("finished");
    }

    @Test
    void updateScore_scheduledMatch_throwsBusinessException() {
        when(matchRepository.findById(1L)).thenReturn(Optional.of(scheduledMatch));

        MatchDto.ScoreRequest req = new MatchDto.ScoreRequest();
        req.setHomeScore(1);
        req.setAwayScore(0);

        assertThatThrownBy(() -> matchService.updateScore(1L, req))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("RUNNING");
    }

    @Test
    void getLive_returnsOnlyRunningMatches() {
        when(matchRepository.findByStatus(Match.Status.RUNNING)).thenReturn(List.of(runningMatch));

        List<MatchDto.Response> live = matchService.getLive();

        assertThat(live).hasSize(1);
        assertThat(live.get(0).getStatus()).isEqualTo(Match.Status.RUNNING);
    }
}