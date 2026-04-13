package com.ftms.service;

import com.ftms.dto.PlayerDto;
import com.ftms.dto.TeamDto;
import com.ftms.entity.Player;
import com.ftms.entity.Team;
import com.ftms.entity.User;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.PlayerRepository;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamService {

    private static final int MAX_SQUAD_SIZE = 25;

    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final UserRepository userRepository;

    public List<TeamDto.Response> getAll() {
        return teamRepository.findAll().stream().map(TeamDto.Response::from).toList();
    }

    public TeamDto.Response getById(Long id) {
        return TeamDto.Response.from(findOrThrow(id));
    }

    @Transactional
    public TeamDto.Response create(TeamDto.Request request) {
        Team team = Team.builder()
                .name(request.getName())
                .city(request.getCity())
                .build();
        return TeamDto.Response.from(teamRepository.save(team));
    }

    @Transactional
    public PlayerDto.Response addPlayer(Long teamId, Long playerId, String requesterUsername) {
        Team team = findOrThrow(teamId);
        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new ResourceNotFoundException("Player not found: " + playerId));

        User requester = userRepository.findByUsername(requesterUsername).orElseThrow();
        if (requester.getRole() == User.Role.MANAGER) {
            if (requester.getManagedTeam() == null || !requester.getManagedTeam().getId().equals(teamId)) {
                throw new BusinessException("Manager can only manage their own team");
            }
        }

        if (player.getTeam() != null) {
            throw new BusinessException("Player already belongs to team: " + player.getTeam().getName());
        }
        long currentSize = playerRepository.countByTeamId(teamId);
        if (currentSize >= MAX_SQUAD_SIZE) {
            throw new BusinessException("Squad is full (max " + MAX_SQUAD_SIZE + " players)");
        }
        player.setTeam(team);
        return PlayerDto.Response.from(playerRepository.save(player));
    }

    @Transactional
    public void removePlayer(Long teamId, Long playerId, String requesterUsername) {
        findOrThrow(teamId);
        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new ResourceNotFoundException("Player not found: " + playerId));

        User requester = userRepository.findByUsername(requesterUsername).orElseThrow();
        if (requester.getRole() == User.Role.MANAGER) {
            if (requester.getManagedTeam() == null || !requester.getManagedTeam().getId().equals(teamId)) {
                throw new BusinessException("Manager can only manage their own team");
            }
        }

        if (player.getTeam() == null || !player.getTeam().getId().equals(teamId)) {
            throw new BusinessException("Player does not belong to this team");
        }
        player.setTeam(null);
        playerRepository.save(player);
    }

    public List<PlayerDto.Response> getSquad(Long teamId) {
        findOrThrow(teamId);
        return playerRepository.findByTeamId(teamId).stream()
                .map(PlayerDto.Response::from)
                .toList();
    }

    public Team findOrThrow(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + id));
    }
}
