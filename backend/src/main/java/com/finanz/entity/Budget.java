package com.finanz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Check;
import java.math.BigDecimal;

@Entity
@Table(name = "budgets", indexes = {
    @Index(name = "idx_budget_user_period", columnList = "user_id,budget_year,budget_month"),
    @Index(name = "idx_budget_category", columnList = "category_id")
})
@Check(constraints = "amount_limit > 0 AND alert_threshold >= 1 AND alert_threshold <= 100")
@Getter
@Setter
@NoArgsConstructor
public class Budget {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull @Min(2000) @Column(name = "budget_year", nullable = false)
    private Integer year;

    @NotNull @Min(1) @Max(12) @Column(name = "budget_month", nullable = false)
    private Integer month;

    @NotNull @DecimalMin(value = "0.01") @Column(name = "amount_limit", nullable = false, precision = 19, scale = 2)
    private BigDecimal amountLimit;

    @NotNull @Min(1) @Max(100) @Column(nullable = false)
    private Integer alertThreshold = 80;

    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id")
    private Category category;
}
