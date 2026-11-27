package com.finanz.dto;

import com.finanz.entity.GoalStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalResponse(Long id, String name, BigDecimal targetAmount, BigDecimal contributed, BigDecimal remaining, BigDecimal progressPercent, LocalDate deadline, GoalStatus status) {}
