package com.finance.service;

import com.finance.dto.AuthRequest;
import com.finance.dto.AuthResponse;
import com.finance.dto.RegisterRequest;
import com.finance.entity.Role;
import com.finance.entity.User;
import com.finance.exception.AuthException;
import com.finance.repository.UserRepository;
import com.finance.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new AuthException("Email is required");
        }
        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new AuthException("Username is required");
        }
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new AuthException("Password must be at least 6 characters");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new AuthException("Email already registered");
        }
        
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new AuthException("Username already taken");
        }

        User user = new User(request.getUsername(), passwordEncoder.encode(request.getPassword()), request.getEmail());
        userRepository.save(user);
        String token = jwtService.generateToken(user);
        return new AuthResponse(user, token);
    }

    public AuthResponse login(AuthRequest request) {
        System.out.println("Here!");
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = (User) authentication.getPrincipal();
        String token = jwtService.generateToken(user);
        return new AuthResponse(user, token);
    }

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        System.out.println("getCurrentUser - Authentication: " + authentication);
        if (authentication == null || !authentication.isAuthenticated()) {
            System.out.println("getCurrentUser - No authentication or not authenticated");
            return null;
        }
        System.out.println("getCurrentUser - Principal: " + authentication.getPrincipal());
        return (User) authentication.getPrincipal();
    }
}