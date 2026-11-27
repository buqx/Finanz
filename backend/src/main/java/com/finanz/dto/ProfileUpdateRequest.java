package com.finanz.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(@NotBlank @Size(max = 100) String name, @NotBlank @Email @Size(max = 180) String email, @NotBlank @Pattern(regexp = "[A-Z]{3}") String currency, boolean compactView) {}
