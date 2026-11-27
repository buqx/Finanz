package com.finanz.dto;

import java.math.BigDecimal;

public record ExpenseDistributionResponse(Long categoryId, String categoryName, BigDecimal total) {}
