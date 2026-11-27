package com.finanz.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record ContributionResponse(Long id, BigDecimal amount, String note, Instant contributedAt) {}
