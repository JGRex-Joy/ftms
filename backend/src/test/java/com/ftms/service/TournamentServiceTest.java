package com.ftms.service;

import com.ftms.dto.TournamentDto;
import com.ftms.entity.Tournament;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.TournamentRepository;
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
class TournamentServiceTest {

    @Mock TournamentRepository tournamentRepository;

    @InjectMocks TournamentService tournamentService;

    @Test
    void create_validRequest_returnsSavedTournament() {
        TournamentDto.Request request = new TournamentDto.Request();
        request.setName("Spring Cup 2025");

        Tournament saved = Tournament.builder()
                .id(1L).name("Spring Cup 2025").status(Tournament.Status.OPEN).build();
        when(tournamentRepository.save(any())).thenReturn(saved);

        TournamentDto.Response response = tournamentService.create(request);

        assertThat(response.getName()).isEqualTo("Spring Cup 2025");
        assertThat(response.getStatus()).isEqualTo(Tournament.Status.OPEN);
    }

    @Test
    void getById_notFound_throwsResourceNotFoundException() {
        when(tournamentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> tournamentService.getById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void getAll_returnsAll() {
        Tournament t1 = Tournament.builder().id(1L).name("A").status(Tournament.Status.OPEN).build();
        Tournament t2 = Tournament.builder().id(2L).name("B").status(Tournament.Status.IN_PROGRESS).build();
        when(tournamentRepository.findAll()).thenReturn(List.of(t1, t2));

        List<TournamentDto.Response> all = tournamentService.getAll();

        assertThat(all).hasSize(2);
    }

    @Test
    void updateStatus_existingTournament_updatesStatus() {
        Tournament tournament = Tournament.builder()
                .id(1L).name("Cup").status(Tournament.Status.OPEN).build();
        when(tournamentRepository.findById(1L)).thenReturn(Optional.of(tournament));
        when(tournamentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        TournamentDto.Response response = tournamentService.updateStatus(1L, Tournament.Status.IN_PROGRESS);

        assertThat(response.getStatus()).isEqualTo(Tournament.Status.IN_PROGRESS);
    }

    @Test
    void delete_existingTournament_callsRepositoryDelete() {
        Tournament tournament = Tournament.builder()
                .id(1L).name("Cup").status(Tournament.Status.OPEN).build();
        when(tournamentRepository.findById(1L)).thenReturn(Optional.of(tournament));

        tournamentService.delete(1L);

        verify(tournamentRepository).delete(tournament);
    }

    @Test
    void delete_notFound_throwsResourceNotFoundException() {
        when(tournamentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> tournamentService.delete(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}