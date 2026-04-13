package com.ftms.service;

import com.ftms.dto.PlayerDto;
import com.ftms.entity.Player;
import com.ftms.entity.Team;
import com.ftms.entity.User;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.PlayerRepository;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final PasswordEncoder passwordEncoder;

    public List<PlayerDto.Response> getAll() {
        return playerRepository.
                findAll().
                stream().
                map(PlayerDto.Response::from).
                toList();
    }

    public List<PlayerDto.Response> getAllForUser(Authentication auth) {
        if (auth == null) {
            return getAll();
        }

        String username = auth.getName();
        User user = userRepository.findByUsername(username).orElse(null);

        if (user == null || user.getRole() == User.Role.ADMIN) {
            return getAll();
        }

        if (user.getRole() == User.Role.MANAGER) {
            Team team = user.getManagedTeam();
            if (team == null) return java.util.Collections.emptyList();
            return playerRepository.findByTeamId(team.getId()).stream()
                    .map(PlayerDto.Response::from).toList();
        }

        if (user.getRole() == User.Role.PLAYER) {
            Player playerProfile = user.getPlayer();
            if (playerProfile == null || playerProfile.getTeam() == null) return java.util.Collections.emptyList();
            return playerRepository.findByTeamId(playerProfile.getTeam().getId()).stream()
                    .map(PlayerDto.Response::from).toList();
        }

        return getAll();
    }

    public List<PlayerDto.Response> getFreeAgents() {
        return playerRepository.findByTeamIsNull().stream().map(PlayerDto.Response::from).toList();
    }

    public PlayerDto.Response getById(Long id) {
        return PlayerDto.Response.from(findOrThrow(id));
    }

    @Transactional
    public PlayerDto.Response create(PlayerDto.Request request, String managerUsername) {
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            throw new BusinessException("Player username is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new BusinessException("Player password is required");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Username already taken: " + request.getUsername());
        }

        User manager = userRepository.findByUsername(managerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
        Team team = manager.getManagedTeam();

        Player player = Player.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .position(request.getPosition())
                .number(request.getNumber())
                .team(team)
                .build();
        Player saved = playerRepository.save(player);

        User playerUser = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.PLAYER)
                .player(saved)
                .build();
        userRepository.save(playerUser);

        return PlayerDto.Response.from(playerRepository.findById(saved.getId()).orElseThrow());
    }

    @Transactional
    public PlayerDto.Response createByAdmin(PlayerDto.Request request) {
        if (request.getUsername() != null && !request.getUsername().isBlank()) {
            if (userRepository.existsByUsername(request.getUsername())) {
                throw new BusinessException("Username already taken: " + request.getUsername());
            }
        }

        Team team = null;
        if (request.getTeamId() != null) {
            team = teamRepository.findById(request.getTeamId())
                    .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + request.getTeamId()));
        }

        Player player = Player.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .position(request.getPosition())
                .number(request.getNumber())
                .team(team)
                .build();
        Player saved = playerRepository.save(player);

        if (request.getUsername() != null && !request.getUsername().isBlank() &&
                request.getPassword() != null && !request.getPassword().isBlank()) {
            User playerUser = User.builder()
                    .username(request.getUsername())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(User.Role.PLAYER)
                    .player(saved)
                    .build();
            userRepository.save(playerUser);
        }

        return PlayerDto.Response.from(playerRepository.findById(saved.getId()).orElseThrow());
    }

    @Transactional
    public void delete(Long id) {
        Player player = findOrThrow(id);
        if (player.getUser() != null) {
            userRepository.delete(player.getUser());
        }
        playerRepository.delete(player);
    }

    public Player findOrThrow(Long id) {
        return playerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Player not found: " + id));
    }
}
