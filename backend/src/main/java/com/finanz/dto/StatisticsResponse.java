package com.finanz.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record StatisticsResponse(LocalDate from, LocalDate to, BigDecimal incomeTotal, BigDecimal expenseTotal, BigDecimal netBalance, List<ExpenseDistributionResponse> expenseDistribution) {}
