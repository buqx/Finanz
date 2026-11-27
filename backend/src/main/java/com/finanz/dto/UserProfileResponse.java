package com.finanz.dto;

import com.finanz.entity.UserRole;

public record UserProfileResponse(Long id, String name, String email, String currency, boolean compactView, UserRole role) {}
