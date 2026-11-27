package com.finanz.repository;

import com.finanz.entity.MovementType;
import com.finanz.entity.Transaction;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserIdOrderByTransactionDateDesc(Long userId);
    List<Transaction> findByUserIdAndTransactionDateBetweenOrderByTransactionDateDesc(Long userId, LocalDate from, LocalDate to);
    Optional<Transaction> findByIdAndUserId(Long id, Long userId);
    @Query("select coalesce(sum(t.amount), 0) from Transaction t where t.user.id = :userId and t.type = :type and t.transactionDate between :from and :to")
    BigDecimal sumByUserAndTypeAndPeriod(@Param("userId") Long userId, @Param("type") MovementType type, @Param("from") LocalDate from, @Param("to") LocalDate to);
    @Query("select c.id, c.name, coalesce(sum(t.amount), 0) from Transaction t left join t.category c where t.user.id = :userId and t.type = :type and t.transactionDate between :from and :to group by c.id, c.name")
    List<Object[]> expenseDistribution(@Param("userId") Long userId, @Param("type") MovementType type, @Param("from") LocalDate from, @Param("to") LocalDate to);
    boolean existsByCategoryId(Long categoryId);
    @Query("select coalesce(sum(t.amount), 0) from Transaction t where t.user.id = :userId and t.type = com.finanz.entity.MovementType.GASTO and t.transactionDate between :from and :to and (:categoryId is null or t.category.id = :categoryId)")
    BigDecimal sumExpenses(@Param("userId") Long userId, @Param("from") LocalDate from, @Param("to") LocalDate to, @Param("categoryId") Long categoryId);
}
