package com.finanz.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.finanz.entity.Budget;
import com.finanz.entity.User;
import com.finanz.repository.BudgetRepository;
import com.finanz.repository.TransactionRepository;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class BudgetServiceTest {
    @Mock BudgetRepository budgets;
    @Mock TransactionRepository transactions;
    @Mock CurrentUserService currentUser;
    @Mock CategoryService categories;
    @InjectMocks BudgetService service;

    @Test
    void triggersAlertAtConfiguredThresholdAndReportsExactDecimalConsumption() {
        User user = new User();
        user.setId(4L);
        Budget budget = new Budget();
        budget.setId(12L);
        budget.setUser(user);
        budget.setYear(2026);
        budget.setMonth(4);
        budget.setAmountLimit(new BigDecimal("200.00"));
        budget.setAlertThreshold(75);
        when(currentUser.requireUser()).thenReturn(user);
        when(budgets.findByUserIdAndYearAndMonthOrderById(4L, 2026, 4)).thenReturn(List.of(budget));
        when(transactions.sumExpenses(4L, java.time.LocalDate.of(2026, 4, 1), java.time.LocalDate.of(2026, 4, 30), null))
            .thenReturn(new BigDecimal("150.00"));

        var result = service.list(2026, 4).getFirst();

        assertThat(result.spent()).isEqualByComparingTo("150.00");
        assertThat(result.remaining()).isEqualByComparingTo("50.00");
        assertThat(result.consumedPercent()).isEqualByComparingTo("75.00");
        assertThat(result.alertTriggered()).isTrue();
    }
}
