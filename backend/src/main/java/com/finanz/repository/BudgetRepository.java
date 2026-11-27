package com.finanz.repository;

import com.finanz.entity.Budget;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserIdAndYearAndMonthOrderById(Long userId, Integer year, Integer month);
    List<Budget> findByUserIdOrderByYearDescMonthDesc(Long userId);
    Optional<Budget> findByIdAndUserId(Long id, Long userId);
    boolean existsByCategoryId(Long categoryId);
}
