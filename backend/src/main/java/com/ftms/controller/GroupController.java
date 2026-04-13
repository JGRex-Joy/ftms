package com.ftms.controller;

import com.ftms.dto.GroupDto;
import com.ftms.service.GroupService;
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
@RequestMapping("/api/groups")
@RequiredArgsConstructor
@Tag(name = "Groups")
public class GroupController {

    private final GroupService groupService;

    @GetMapping("/tournament/{tournamentId}")
    @Operation(summary = "Get all groups for a tournament with standings")
    public ResponseEntity<List<GroupDto.Response>> getByTournament(@PathVariable Long tournamentId) {
        return ResponseEntity.ok(groupService.getByTournament(tournamentId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a group (Admin only)")
    public ResponseEntity<GroupDto.Response> create(@Valid @RequestBody GroupDto.CreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(groupService.create(request));
    }

    @PostMapping("/{groupId}/teams/{teamId}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Add team to group (Admin only)")
    public ResponseEntity<GroupDto.Response> addTeam(@PathVariable Long groupId, @PathVariable Long teamId) {
        return ResponseEntity.ok(groupService.addTeam(groupId, teamId));
    }

    @DeleteMapping("/{groupId}/teams/{teamId}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Remove team from group (Admin only)")
    public ResponseEntity<GroupDto.Response> removeTeam(@PathVariable Long groupId, @PathVariable Long teamId) {
        return ResponseEntity.ok(groupService.removeTeam(groupId, teamId));
    }

    @DeleteMapping("/{groupId}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete group (Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long groupId) {
        groupService.delete(groupId);
        return ResponseEntity.noContent().build();
    }
}
