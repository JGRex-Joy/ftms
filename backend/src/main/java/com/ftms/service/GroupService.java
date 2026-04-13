package com.ftms.service;

import com.ftms.dto.GroupDto;
import com.ftms.entity.Match;
import com.ftms.entity.Team;
import com.ftms.entity.Tournament;
import com.ftms.entity.TournamentGroup;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.MatchRepository;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.TournamentGroupRepository;
import com.ftms.repository.TournamentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final TournamentGroupRepository groupRepository;
    private final TournamentRepository tournamentRepository;
    private final TeamRepository teamRepository;
    private final MatchRepository matchRepository;

    public List<GroupDto.Response> getByTournament(Long tournamentId) {
        List<TournamentGroup> groups = groupRepository.findByTournamentIdWithTeams(tournamentId);
        return groups.stream().map(g -> {
            List<Match> groupMatches = matchRepository.findByGroupId(g.getId());
            return GroupDto.Response.from(g, groupMatches);
        }).toList();
    }

    @Transactional
    public GroupDto.Response create(GroupDto.CreateRequest request) {
        Tournament tournament = tournamentRepository.findById(request.getTournamentId())
                .orElseThrow(() -> new ResourceNotFoundException("Tournament not found: " + request.getTournamentId()));

        TournamentGroup group = TournamentGroup.builder()
                .name(request.getName())
                .tournament(tournament)
                .teams(new ArrayList<>())
                .build();

        if (request.getTeamIds() != null) {
            for (Long teamId : request.getTeamIds()) {
                Team team = teamRepository.findById(teamId)
                        .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + teamId));
                group.getTeams().add(team);
            }
        }

        TournamentGroup saved = groupRepository.save(group);
        List<Match> groupMatches = matchRepository.findByGroupId(saved.getId());
        return GroupDto.Response.from(saved, groupMatches);
    }

    @Transactional
    public GroupDto.Response addTeam(Long groupId, Long teamId) {
        TournamentGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found: " + groupId));
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + teamId));

        boolean alreadyIn = group.getTeams().stream().anyMatch(t -> t.getId().equals(teamId));
        if (alreadyIn) throw new BusinessException("Team already in this group");

        group.getTeams().add(team);
        TournamentGroup saved = groupRepository.save(group);
        List<Match> groupMatches = matchRepository.findByGroupId(saved.getId());
        return GroupDto.Response.from(saved, groupMatches);
    }

    @Transactional
    public GroupDto.Response removeTeam(Long groupId, Long teamId) {
        TournamentGroup group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found: " + groupId));
        group.getTeams().removeIf(t -> t.getId().equals(teamId));
        TournamentGroup saved = groupRepository.save(group);
        List<Match> groupMatches = matchRepository.findByGroupId(saved.getId());
        return GroupDto.Response.from(saved, groupMatches);
    }

    @Transactional
    public void delete(Long groupId) {
        groupRepository.deleteById(groupId);
    }
}
