package com.finanz.repository;

import com.finanz.entity.GoalContribution;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GoalContributionRepository extends JpaRepository<GoalContribution, Long> {
    List<GoalContribution> findByGoalIdOrderByContributedAtDesc(Long goalId);
    @Query("select coalesce(sum(c.amount), 0) from GoalContribution c where c.goal.id = :goalId")
    BigDecimal sumByGoalId(@Param("goalId") Long goalId);
}
