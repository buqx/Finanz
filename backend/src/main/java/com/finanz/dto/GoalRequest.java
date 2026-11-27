package com.finanz.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalRequest(@NotBlank @Size(max = 120) String name, @NotNull @DecimalMin(value = "0.01") BigDecimal targetAmount, @NotNull LocalDate deadline) {}
