package com.finanz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Check;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "transactions", indexes = {
    @Index(name = "idx_transaction_user_date", columnList = "user_id,transaction_date"),
    @Index(name = "idx_transaction_user_type_date", columnList = "user_id,type,transaction_date"),
    @Index(name = "idx_transaction_category", columnList = "category_id")
})
@Check(constraints = "amount > 0")
@Getter
@Setter
@NoArgsConstructor
public class Transaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull @DecimalMin(value = "0.01") @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @NotNull @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10)
    private MovementType type;

    @NotNull @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(length = 300)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id")
    private Category category;
}
