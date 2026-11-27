package com.finanz.service;

import com.finanz.dto.AdminMetricsResponse;
import com.finanz.repository.BudgetRepository;
import com.finanz.repository.CategoryRepository;
import com.finanz.repository.SavingGoalRepository;
import com.finanz.repository.TransactionRepository;
import com.finanz.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminMetricsService {
    private final UserRepository users;
    private final TransactionRepository transactions;
    private final BudgetRepository budgets;
    private final SavingGoalRepository goals;
    private final CategoryRepository categories;

    public AdminMetricsService(UserRepository users, TransactionRepository transactions, BudgetRepository budgets,
            SavingGoalRepository goals, CategoryRepository categories) {
        this.users = users;
        this.transactions = transactions;
        this.budgets = budgets;
        this.goals = goals;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public AdminMetricsResponse metrics() {
        return new AdminMetricsResponse(users.count(), transactions.count(), budgets.count(), goals.count(), categories.countByDefaultCategoryTrue());
    }
}
