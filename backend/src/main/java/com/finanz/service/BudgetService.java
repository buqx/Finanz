package com.finanz.service;

import com.finanz.dto.AlertResponse;
import com.finanz.dto.BudgetRequest;
import com.finanz.dto.BudgetResponse;
import com.finanz.entity.Budget;
import com.finanz.entity.Category;
import com.finanz.entity.MovementType;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.BudgetRepository;
import com.finanz.repository.TransactionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BudgetService {
    private final BudgetRepository budgets;
    private final TransactionRepository transactions;
    private final CurrentUserService currentUser;
    private final CategoryService categoryService;

    public BudgetService(BudgetRepository budgets, TransactionRepository transactions, CurrentUserService currentUser, CategoryService categoryService) {
        this.budgets = budgets;
        this.transactions = transactions;
        this.currentUser = currentUser;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> list(Integer year, Integer month) {
        Long userId = currentUser.requireUser().getId();
        if ((year == null) != (month == null)) throw new ApiException(HttpStatus.BAD_REQUEST, "Año y mes deben enviarse juntos");
        List<Budget> results = year == null ? budgets.findByUserIdOrderByYearDescMonthDesc(userId)
            : budgets.findByUserIdAndYearAndMonthOrderById(userId, year, month);
        return results.stream().map(this::response).toList();
    }

    @Transactional
    public BudgetResponse create(BudgetRequest request) {
        User user = currentUser.requireUser();
        Category category = category(request.categoryId(), user.getId());
        boolean duplicate = budgets.findByUserIdAndYearAndMonthOrderById(user.getId(), request.year(), request.month()).stream()
            .anyMatch(existing -> sameCategory(existing.getCategory(), category));
        if (duplicate) throw new ApiException(HttpStatus.CONFLICT, "Ya existe un presupuesto para este periodo y categoría");
        Budget budget = new Budget();
        budget.setUser(user);
        apply(budget, request, category);
        return response(budgets.save(budget));
    }

    @Transactional
    public BudgetResponse update(Long id, BudgetRequest request) {
        User user = currentUser.requireUser();
        Budget budget = budgets.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Presupuesto no encontrado"));
        Category category = category(request.categoryId(), user.getId());
        boolean duplicate = budgets.findByUserIdAndYearAndMonthOrderById(user.getId(), request.year(), request.month()).stream()
            .anyMatch(existing -> !existing.getId().equals(id) && sameCategory(existing.getCategory(), category));
        if (duplicate) throw new ApiException(HttpStatus.CONFLICT, "Ya existe un presupuesto para este periodo y categoría");
        apply(budget, request, category);
        return response(budgets.save(budget));
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUser.requireUser();
        Budget budget = budgets.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Presupuesto no encontrado"));
        budgets.delete(budget);
    }

    @Transactional(readOnly = true)
    public List<AlertResponse> alerts(int year, int month) {
        return budgets.findByUserIdAndYearAndMonthOrderById(currentUser.requireUser().getId(), year, month).stream()
            .map(this::response)
            .filter(BudgetResponse::alertTriggered)
            .map(summary -> new AlertResponse(summary.id(), "El gasto alcanzó el umbral configurado del presupuesto",
                summary.spent(), summary.amountLimit(), summary.consumedPercent(), summary.alertThreshold()))
            .toList();
    }

    private void apply(Budget budget, BudgetRequest request, Category category) {
        if (request.amountLimit().signum() <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "El límite debe ser mayor que cero");
        budget.setYear(request.year());
        budget.setMonth(request.month());
        budget.setAmountLimit(request.amountLimit());
        budget.setAlertThreshold(request.alertThreshold());
        budget.setCategory(category);
    }

    private Category category(Long categoryId, Long userId) {
        return categoryId == null ? null : categoryService.requireUsable(categoryId, userId, MovementType.GASTO);
    }

    private boolean sameCategory(Category left, Category right) {
        return left == null ? right == null : right != null && left.getId().equals(right.getId());
    }

    private BudgetResponse response(Budget budget) {
        YearMonth period = YearMonth.of(budget.getYear(), budget.getMonth());
        Long categoryId = budget.getCategory() == null ? null : budget.getCategory().getId();
        BigDecimal spent = transactions.sumExpenses(budget.getUser().getId(), period.atDay(1), period.atEndOfMonth(), categoryId);
        BigDecimal limit = budget.getAmountLimit();
        BigDecimal percent = spent.multiply(BigDecimal.valueOf(100)).divide(limit, 2, RoundingMode.HALF_UP);
        boolean alert = percent.compareTo(BigDecimal.valueOf(budget.getAlertThreshold())) >= 0;
        BigDecimal remaining = limit.subtract(spent);
        Category category = budget.getCategory();
        return new BudgetResponse(budget.getId(), budget.getYear(), budget.getMonth(), limit, spent, remaining, percent,
            budget.getAlertThreshold(), alert, categoryId, category == null ? null : category.getName());
    }
}
