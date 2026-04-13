package com.ftms.controller;

import com.ftms.dto.PlayerDto;
import com.ftms.dto.TeamDto;
import com.ftms.service.TeamService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@RequiredArgsConstructor
@Tag(name = "Teams")
public class TeamController {

    private final TeamService teamService;

    @GetMapping
    @Operation(summary = "Get all teams")
    public ResponseEntity<List<TeamDto.Response>> getAll() {
        return ResponseEntity.ok(teamService.getAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get team by ID")
    public ResponseEntity<TeamDto.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getById(id));
    }

    @GetMapping("/{id}/players")
    @Operation(summary = "Get team squad")
    public ResponseEntity<List<PlayerDto.Response>> getSquad(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getSquad(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create team (Admin only)")
    public ResponseEntity<TeamDto.Response> create(@Valid @RequestBody TeamDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(teamService.create(request));
    }

    @PostMapping("/{id}/players/{playerId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Add player to team (Manager/Admin)")
    public ResponseEntity<PlayerDto.Response> addPlayer(
            @PathVariable Long id,
            @PathVariable Long playerId,
            Authentication auth) {
        return ResponseEntity.ok(teamService.addPlayer(id, playerId, auth.getName()));
    }

    @DeleteMapping("/{id}/players/{playerId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Remove player from team (Manager/Admin)")
    public ResponseEntity<Void> removePlayer(
            @PathVariable Long id,
            @PathVariable Long playerId,
            Authentication auth) {
        teamService.removePlayer(id, playerId, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
