package com.finanz.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record BudgetRequest(@NotNull @Min(2000) Integer year, @NotNull @Min(1) @Max(12) Integer month, @NotNull @DecimalMin(value = "0.01") BigDecimal amountLimit, @NotNull @Min(1) @Max(100) Integer alertThreshold, Long categoryId) {}
