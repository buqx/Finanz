package com.finanz.dto;

public record AuthResponse(String token, String tokenType, long expiresIn, UserProfileResponse user) {}
