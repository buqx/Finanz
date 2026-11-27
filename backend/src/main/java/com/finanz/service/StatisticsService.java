package com.finanz.service;

import com.finanz.dto.ExpenseDistributionResponse;
import com.finanz.dto.StatisticsResponse;
import com.finanz.entity.MovementType;
import com.finanz.exception.ApiException;
import com.finanz.repository.TransactionRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatisticsService {
    private final TransactionRepository transactions;
    private final CurrentUserService currentUser;

    public StatisticsService(TransactionRepository transactions, CurrentUserService currentUser) {
        this.transactions = transactions;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public StatisticsResponse calculate(LocalDate from, LocalDate to) {
        if (from == null || to == null || from.isAfter(to)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Indica un periodo válido con fecha inicial y final");
        }
        Long userId = currentUser.requireUser().getId();
        BigDecimal income = transactions.sumByUserAndTypeAndPeriod(userId, MovementType.INGRESO, from, to);
        BigDecimal expenses = transactions.sumByUserAndTypeAndPeriod(userId, MovementType.GASTO, from, to);
        List<ExpenseDistributionResponse> distribution = transactions.expenseDistribution(userId, MovementType.GASTO, from, to).stream()
            .map(row -> new ExpenseDistributionResponse((Long) row[0], (String) row[1], (BigDecimal) row[2])).toList();
        return new StatisticsResponse(from, to, income, expenses, income.subtract(expenses), distribution);
    }
}
