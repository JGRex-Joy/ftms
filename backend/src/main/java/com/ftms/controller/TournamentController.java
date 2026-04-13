package com.ftms.controller;

import com.ftms.dto.TournamentDto;
import com.ftms.entity.Tournament;
import com.ftms.service.TournamentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tournaments")
@RequiredArgsConstructor
@Tag(name = "Tournaments")
public class TournamentController {

    private final TournamentService tournamentService;

    @GetMapping
    @Operation(summary = "Get all tournaments")
    public ResponseEntity<List<TournamentDto.Response>> getAll() {
        return ResponseEntity.ok(tournamentService.getAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get tournament by ID")
    public ResponseEntity<TournamentDto.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create tournament (Admin only)")
    public ResponseEntity<TournamentDto.Response> create(@Valid @RequestBody TournamentDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tournamentService.create(request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update tournament status (Admin only)")
    public ResponseEntity<TournamentDto.Response> updateStatus(
            @PathVariable Long id,
            @RequestParam Tournament.Status status) {
        return ResponseEntity.ok(tournamentService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete tournament (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tournamentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
