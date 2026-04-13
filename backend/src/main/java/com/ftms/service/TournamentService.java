package com.ftms.service;

import com.ftms.dto.TournamentDto;
import com.ftms.entity.Tournament;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TournamentService {

    private final TournamentRepository tournamentRepository;

    public List<TournamentDto.Response> getAll() {
        return tournamentRepository.findAll()
                .stream()
                .map(TournamentDto.Response::from)
                .toList();
    }

    public TournamentDto.Response getById(Long id) {
        return TournamentDto.Response.from(findOrThrow(id));
    }

    @Transactional
    public TournamentDto.Response create(TournamentDto.Request request) {
        Tournament tournament = Tournament.builder()
                .name(request.getName())
                .status(Tournament.Status.OPEN)
                .build();
        return TournamentDto.Response.from(tournamentRepository.save(tournament));
    }

    @Transactional
    public TournamentDto.Response updateStatus(Long id, Tournament.Status status) {
        Tournament tournament = findOrThrow(id);
        tournament.setStatus(status);
        return TournamentDto.Response.from(tournamentRepository.save(tournament));
    }

    @Transactional
    public void delete(Long id) {
        tournamentRepository.delete(findOrThrow(id));
    }

    public Tournament findOrThrow(Long id) {
        return tournamentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tournament not found: " + id));
    }
}
