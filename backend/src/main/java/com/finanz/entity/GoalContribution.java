package com.finanz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Check;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "goal_contributions", indexes = @Index(name = "idx_contribution_goal", columnList = "goal_id,contributed_at"))
@Check(constraints = "amount > 0")
@Getter
@Setter
@NoArgsConstructor
public class GoalContribution {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull @DecimalMin(value = "0.01") @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(length = 200)
    private String note;

    @Column(name = "contributed_at", nullable = false, updatable = false)
    private Instant contributedAt = Instant.now();

    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "goal_id", nullable = false)
    private SavingGoal goal;
}
