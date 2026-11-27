package com.finanz.dto;

import com.finanz.entity.MovementType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(@NotNull @DecimalMin(value = "0.01") BigDecimal amount, @NotNull MovementType type, @NotNull LocalDate transactionDate, @Size(max = 300) String description, Long categoryId) {}
