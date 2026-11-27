package com.finanz.service;

import com.finanz.dto.AuthResponse;
import com.finanz.dto.LoginRequest;
import com.finanz.dto.RegisterRequest;
import com.finanz.dto.UserProfileResponse;
import com.finanz.entity.User;
import com.finanz.entity.UserRole;
import com.finanz.exception.ApiException;
import com.finanz.repository.UserRepository;
import com.finanz.config.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (users.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "El correo ya está registrado");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.USER);
        User saved = users.save(user);
        return response(saved);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(request.email())
            .filter(account -> passwordEncoder.matches(request.password(), account.getPasswordHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Correo o contraseña inválidos"));
        return response(user);
    }

    private AuthResponse response(User user) {
        return new AuthResponse(jwtService.createToken(user), "Bearer", jwtService.expirationSeconds(),
            new UserProfileResponse(user.getId(), user.getName(), user.getEmail(), user.getCurrency(), user.isCompactView(), user.getRole()));
    }
}
