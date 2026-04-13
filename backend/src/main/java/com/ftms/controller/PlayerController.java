package com.ftms.controller;

import com.ftms.dto.PlayerDto;
import com.ftms.service.PlayerService;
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
@RequestMapping("/api/players")
@RequiredArgsConstructor
@Tag(name = "Players")
public class PlayerController {

    private final PlayerService playerService;

    @GetMapping
    @Operation(summary = "Get all players (Admin: all players; Manager/Player: own team only)")
    public ResponseEntity<List<PlayerDto.Response>> getAll(Authentication auth) {
        return ResponseEntity.ok(playerService.getAllForUser(auth));
    }

    @GetMapping("/free-agents")
    @Operation(summary = "Get free agents (no team)")
    public ResponseEntity<List<PlayerDto.Response>> getFreeAgents() {
        return ResponseEntity.ok(playerService.getFreeAgents());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get player by ID")
    public ResponseEntity<PlayerDto.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(playerService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create player with account (Manager only — auto-assigns to manager's team)")
    public ResponseEntity<PlayerDto.Response> create(
            @Valid @RequestBody PlayerDto.Request request,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(playerService.create(request, auth.getName()));
    }

    @PostMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create player (Admin — no team auto-assignment)")
    public ResponseEntity<PlayerDto.Response> createByAdmin(@Valid @RequestBody PlayerDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(playerService.createByAdmin(request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete player (Admin/Manager)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        playerService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
