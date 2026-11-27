package com.finanz.dto;

import java.math.BigDecimal;

public record BudgetResponse(Long id, int year, int month, BigDecimal amountLimit, BigDecimal spent, BigDecimal remaining, BigDecimal consumedPercent, int alertThreshold, boolean alertTriggered, Long categoryId, String categoryName) {}
