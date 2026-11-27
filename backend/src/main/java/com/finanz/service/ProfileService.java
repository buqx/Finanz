package com.finanz.service;

import com.finanz.dto.ProfileUpdateRequest;
import com.finanz.dto.UserProfileResponse;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final CurrentUserService currentUser;
    private final UserRepository users;

    public ProfileService(CurrentUserService currentUser, UserRepository users) {
        this.currentUser = currentUser;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse get() {
        return response(currentUser.requireUser());
    }

    @Transactional
    public UserProfileResponse update(ProfileUpdateRequest request) {
        User user = currentUser.requireUser();
        users.findByEmailIgnoreCase(request.email()).ifPresent(existing -> {
            if (!existing.getId().equals(user.getId())) {
                throw new ApiException(HttpStatus.CONFLICT, "El correo ya está registrado");
            }
        });
        user.setName(request.name().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setCurrency(request.currency());
        user.setCompactView(request.compactView());
        return response(users.save(user));
    }

    private UserProfileResponse response(User user) {
        return new UserProfileResponse(user.getId(), user.getName(), user.getEmail(), user.getCurrency(), user.isCompactView(), user.getRole());
    }
}
