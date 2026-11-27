package com.finanz.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ContributionRequest(@NotNull @DecimalMin(value = "0.01") BigDecimal amount, @Size(max = 200) String note) {}
