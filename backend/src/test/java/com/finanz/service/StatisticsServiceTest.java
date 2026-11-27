package com.finanz.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.finanz.entity.MovementType;
import com.finanz.entity.User;
import com.finanz.repository.TransactionRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StatisticsServiceTest {
    @Mock TransactionRepository transactions;
    @Mock CurrentUserService currentUser;
    @InjectMocks StatisticsService service;

    private final LocalDate from = LocalDate.of(2026, 1, 1);
    private final LocalDate to = LocalDate.of(2026, 1, 31);

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setId(7L);
        when(currentUser.requireUser()).thenReturn(user);
    }

    @Test
    void calculatesNetBalanceAsIncomeMinusExpensesUsingBigDecimal() {
        when(transactions.sumByUserAndTypeAndPeriod(7L, MovementType.INGRESO, from, to)).thenReturn(new BigDecimal("1250.10"));
        when(transactions.sumByUserAndTypeAndPeriod(7L, MovementType.GASTO, from, to)).thenReturn(new BigDecimal("875.35"));
        when(transactions.expenseDistribution(7L, MovementType.GASTO, from, to)).thenReturn(List.of());

        var result = service.calculate(from, to);

        assertThat(result.incomeTotal()).isEqualByComparingTo("1250.10");
        assertThat(result.expenseTotal()).isEqualByComparingTo("875.35");
        assertThat(result.netBalance()).isEqualByComparingTo("374.75");
    }

    @Test
    void preservesUncategorizedExpensesInDistribution() {
        when(transactions.sumByUserAndTypeAndPeriod(7L, MovementType.INGRESO, from, to)).thenReturn(BigDecimal.ZERO);
        when(transactions.sumByUserAndTypeAndPeriod(7L, MovementType.GASTO, from, to)).thenReturn(new BigDecimal("50000.00"));
        when(transactions.expenseDistribution(7L, MovementType.GASTO, from, to))
            .thenReturn(List.<Object[]>of(new Object[] { null, null, new BigDecimal("50000.00") }));

        var result = service.calculate(from, to);

        assertThat(result.expenseDistribution()).hasSize(1);
        assertThat(result.expenseDistribution().getFirst().categoryId()).isNull();
        assertThat(result.expenseDistribution().getFirst().total()).isEqualByComparingTo("50000.00");
    }
}
