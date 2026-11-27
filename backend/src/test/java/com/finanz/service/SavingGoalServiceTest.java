package com.finanz.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.finanz.entity.SavingGoal;
import com.finanz.entity.User;
import com.finanz.repository.GoalContributionRepository;
import com.finanz.repository.SavingGoalRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SavingGoalServiceTest {
    @Mock SavingGoalRepository goals;
    @Mock GoalContributionRepository contributions;
    @Mock CurrentUserService currentUser;
    @InjectMocks SavingGoalService service;

    @Test
    void capsProgressAtOneHundredPercentWhenContributionsExceedTarget() {
        User user = new User();
        user.setId(9L);
        SavingGoal goal = new SavingGoal();
        goal.setId(15L);
        goal.setUser(user);
        goal.setName("Laptop");
        goal.setTargetAmount(new BigDecimal("100.00"));
        goal.setDeadline(LocalDate.of(2026, 12, 31));
        when(currentUser.requireUser()).thenReturn(user);
        when(goals.findByUserIdOrderByDeadlineAsc(9L)).thenReturn(List.of(goal));
        when(contributions.sumByGoalId(15L)).thenReturn(new BigDecimal("145.50"));

        var result = service.list().getFirst();

        assertThat(result.progressPercent()).isEqualByComparingTo("100.00");
        assertThat(result.remaining()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(result.contributed()).isEqualByComparingTo("145.50");
    }
}
