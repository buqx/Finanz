package com.finanz.controller;

import com.finanz.dto.ProfileUpdateRequest;
import com.finanz.dto.UserProfileResponse;
import com.finanz.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final ProfileService profile;

    public ProfileController(ProfileService profile) {
        this.profile = profile;
    }

    @GetMapping
    public UserProfileResponse get() {
        return profile.get();
    }

    @PutMapping
    public UserProfileResponse update(@Valid @RequestBody ProfileUpdateRequest request) {
        return profile.update(request);
    }
}
