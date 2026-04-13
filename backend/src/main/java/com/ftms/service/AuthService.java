package com.ftms.service;

import com.ftms.dto.AuthDto;
import com.ftms.entity.Team;
import com.ftms.entity.User;
import com.ftms.exception.BusinessException;
import com.ftms.exception.ResourceNotFoundException;
import com.ftms.repository.TeamRepository;
import com.ftms.repository.UserRepository;
import com.ftms.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtUtils.generateToken(userDetails);
        User user = userRepository.findByUsername(request.getUsername()).orElseThrow();
        Long teamId = null;
        String teamName = null;
        if (user.getManagedTeam() != null) {
            teamId = user.getManagedTeam().getId();
            teamName = user.getManagedTeam().getName();
        }
        return new AuthDto.AuthResponse(token, user.getUsername(), user.getRole().name(), teamId, teamName);
    }

    @Transactional
    public AuthDto.UserResponse createManager(AuthDto.CreateManagerRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Username already taken: " + request.getUsername());
        }
        Team team = teamRepository.findById(request.getTeamId())
                .orElseThrow(() -> new ResourceNotFoundException("Team not found: " + request.getTeamId()));

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.MANAGER)
                .managedTeam(team)
                .build();
        userRepository.save(user);

        // Also set manager on team
        team.setManager(user);
        teamRepository.save(team);

        return AuthDto.UserResponse.from(user);
    }

    public List<AuthDto.UserResponse> getManagers() {
        return userRepository.findByRole(User.Role.MANAGER)
                .stream().map(AuthDto.UserResponse::from).toList();
    }

    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
        if (user.getRole() == User.Role.ADMIN) {
            throw new BusinessException("Cannot delete admin user");
        }
        userRepository.delete(user);
    }
}
