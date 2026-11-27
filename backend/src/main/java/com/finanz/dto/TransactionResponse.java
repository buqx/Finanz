package com.finanz.dto;

import com.finanz.entity.MovementType;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponse(Long id, BigDecimal amount, MovementType type, LocalDate transactionDate, String description, Long categoryId, String categoryName) {}
