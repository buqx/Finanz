package com.finanz.dto;

import com.finanz.entity.MovementType;

public record CategoryResponse(Long id, String name, MovementType type, boolean defaultCategory) {}
