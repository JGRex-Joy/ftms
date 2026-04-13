package com.ftms.controller;

import com.ftms.dto.MatchDto;
import com.ftms.service.MatchService;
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
@RequestMapping("/api/matches")
@RequiredArgsConstructor
@Tag(name = "Matches")
public class MatchController {

    private final MatchService matchService;

    @GetMapping("/tournament/{tournamentId}")
    @Operation(summary = "Get all matches for a tournament (bracket view)")
    public ResponseEntity<List<MatchDto.Response>> getByTournament(@PathVariable Long tournamentId) {
        return ResponseEntity.ok(matchService.getByTournament(tournamentId));
    }

    @GetMapping("/live")
    @Operation(summary = "Get all currently running matches")
    public ResponseEntity<List<MatchDto.Response>> getLive() {
        return ResponseEntity.ok(matchService.getLive());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get match by ID")
    public ResponseEntity<MatchDto.Response> getById(@PathVariable Long id) {
        return ResponseEntity.ok(matchService.getById(id));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Generate bracket matches for a stage (Admin only)")
    public ResponseEntity<List<MatchDto.Response>> generate(@Valid @RequestBody MatchDto.GenerateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(matchService.generateMatches(request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update match status (Admin only)")
    public ResponseEntity<MatchDto.Response> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody MatchDto.StatusRequest request) {
        return ResponseEntity.ok(matchService.updateStatus(id, request.getStatus()));
    }

    @PatchMapping("/{id}/score")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update match score (Admin only, only when RUNNING)")
    public ResponseEntity<MatchDto.Response> updateScore(
            @PathVariable Long id,
            @Valid @RequestBody MatchDto.ScoreRequest request) {
        return ResponseEntity.ok(matchService.updateScore(id, request));
    }
}
