package com.finanz.dto;

import java.math.BigDecimal;

public record AlertResponse(Long budgetId, String message, BigDecimal spent, BigDecimal amountLimit, BigDecimal consumedPercent, int thresholdPercent) {}
