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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TeamServiceTest {

    @Mock TeamRepository teamRepository;
    @Mock PlayerRepository playerRepository;
    @Mock UserRepository userRepository;

    @InjectMocks TeamService teamService;

    private Team team;
    private Player freeAgent;
    private Player takenPlayer;

    private static final String ADMIN_USERNAME = "admin";

    @BeforeEach
    void setUp() {
        team = Team.builder().id(1L).name("FC Test").city("Bishkek").build();

        freeAgent = Player.builder()
                .id(10L).firstName("John").lastName("Doe")
                .position(Player.Position.FWD).number(9).build();

        Team otherTeam = Team.builder().id(2L).name("Rival FC").build();
        takenPlayer = Player.builder()
                .id(11L).firstName("Jane").lastName("Smith")
                .position(Player.Position.MID).number(8).team(otherTeam).build();
    }

    private void mockAdminRequester() {
        User admin = User.builder()
                .id(1L).username(ADMIN_USERNAME).role(User.Role.ADMIN).build();
        when(userRepository.findByUsername(ADMIN_USERNAME)).thenReturn(Optional.of(admin));
    }

    @Test
    void addPlayer_freeAgent_success() {
        mockAdminRequester();
        when(teamRepository.findById(1L)).thenReturn(Optional.of(team));
        when(playerRepository.findById(10L)).thenReturn(Optional.of(freeAgent));
        when(playerRepository.countByTeamId(1L)).thenReturn(0L);
        when(playerRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        PlayerDto.Response response = teamService.addPlayer(1L, 10L, ADMIN_USERNAME);

        assertThat(response.getFirstName()).isEqualTo("John");
        verify(playerRepository).save(freeAgent);
    }

    @Test
    void addPlayer_playerAlreadyInTeam_throwsBusinessException() {
        mockAdminRequester();
        when(teamRepository.findById(1L)).thenReturn(Optional.of(team));
        when(playerRepository.findById(11L)).thenReturn(Optional.of(takenPlayer));

        assertThatThrownBy(() -> teamService.addPlayer(1L, 11L, ADMIN_USERNAME))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("already belongs");
    }

    @Test
    void addPlayer_squadFull_throwsBusinessException() {
        mockAdminRequester();
        when(teamRepository.findById(1L)).thenReturn(Optional.of(team));
        when(playerRepository.findById(10L)).thenReturn(Optional.of(freeAgent));
        when(playerRepository.countByTeamId(1L)).thenReturn(25L);

        assertThatThrownBy(() -> teamService.addPlayer(1L, 10L, ADMIN_USERNAME))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("full");
    }

    @Test
    void addPlayer_teamNotFound_throwsResourceNotFoundException() {
        when(teamRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> teamService.addPlayer(99L, 10L, ADMIN_USERNAME))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void removePlayer_success() {
        mockAdminRequester();
        freeAgent.setTeam(team);
        when(teamRepository.findById(1L)).thenReturn(Optional.of(team));
        when(playerRepository.findById(10L)).thenReturn(Optional.of(freeAgent));
        when(playerRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        teamService.removePlayer(1L, 10L, ADMIN_USERNAME);

        assertThat(freeAgent.getTeam()).isNull();
        verify(playerRepository).save(freeAgent);
    }

    @Test
    void removePlayer_playerNotInThisTeam_throwsBusinessException() {
        mockAdminRequester();
        when(teamRepository.findById(1L)).thenReturn(Optional.of(team));
        when(playerRepository.findById(11L)).thenReturn(Optional.of(takenPlayer));

        assertThatThrownBy(() -> teamService.removePlayer(1L, 11L, ADMIN_USERNAME))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("does not belong");
    }

    @Test
    void addPlayer_managerOwnTeam_success() {
        Team managedTeam = Team.builder().id(1L).name("FC Test").city("Bishkek").build();
        User manager = User.builder()
                .id(2L).username("manager1").role(User.Role.MANAGER).managedTeam(managedTeam).build();
        when(userRepository.findByUsername("manager1")).thenReturn(Optional.of(manager));
        when(teamRepository.findById(1L)).thenReturn(Optional.of(managedTeam));
        when(playerRepository.findById(10L)).thenReturn(Optional.of(freeAgent));
        when(playerRepository.countByTeamId(1L)).thenReturn(5L);
        when(playerRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        PlayerDto.Response response = teamService.addPlayer(1L, 10L, "manager1");

        assertThat(response.getFirstName()).isEqualTo("John");
    }

    @Test
    void addPlayer_managerForeignTeam_throwsBusinessException() {
        Team otherTeam = Team.builder().id(99L).name("Other FC").build();

        User manager = User.builder()
                .id(2L)
                .username("manager1")
                .role(User.Role.MANAGER)
                .managedTeam(otherTeam)
                .build();

        when(userRepository.findByUsername("manager1"))
                .thenReturn(Optional.of(manager));

        when(teamRepository.findById(1L))
                .thenReturn(Optional.of(team));

        when(playerRepository.findById(10L))
                .thenReturn(Optional.of(freeAgent));
        assertThatThrownBy(() -> teamService.addPlayer(1L, 10L, "manager1"))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("own team");
    }
}