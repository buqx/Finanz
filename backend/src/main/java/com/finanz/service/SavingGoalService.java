package com.finanz.service;

import com.finanz.dto.ContributionRequest;
import com.finanz.dto.ContributionResponse;
import com.finanz.dto.GoalRequest;
import com.finanz.dto.GoalResponse;
import com.finanz.entity.GoalContribution;
import com.finanz.entity.GoalStatus;
import com.finanz.entity.SavingGoal;
import com.finanz.entity.User;
import com.finanz.exception.ApiException;
import com.finanz.repository.GoalContributionRepository;
import com.finanz.repository.SavingGoalRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SavingGoalService {
    private final SavingGoalRepository goals;
    private final GoalContributionRepository contributions;
    private final CurrentUserService currentUser;

    public SavingGoalService(SavingGoalRepository goals, GoalContributionRepository contributions, CurrentUserService currentUser) {
        this.goals = goals;
        this.contributions = contributions;
        this.currentUser = currentUser;
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> list() {
        return goals.findByUserIdOrderByDeadlineAsc(currentUser.requireUser().getId()).stream().map(this::response).toList();
    }

    @Transactional
    public GoalResponse create(GoalRequest request) {
        User owner = currentUser.requireUser();
        SavingGoal goal = new SavingGoal();
        goal.setUser(owner);
        apply(goal, request);
        return response(goals.save(goal));
    }

    @Transactional
    public GoalResponse update(Long id, GoalRequest request) {
        User owner = currentUser.requireUser();
        SavingGoal goal = requireOwned(id, owner.getId());
        apply(goal, request);
        BigDecimal total = contributions.sumByGoalId(id);
        if (goal.getStatus() != GoalStatus.CANCELLED) {
            goal.setStatus(total.compareTo(goal.getTargetAmount()) >= 0 ? GoalStatus.COMPLETED : GoalStatus.ACTIVE);
        }
        return response(goals.save(goal));
    }

    @Transactional
    public void delete(Long id) {
        SavingGoal goal = requireOwned(id, currentUser.requireUser().getId());
        contributions.deleteAll(contributions.findByGoalIdOrderByContributedAtDesc(id));
        goals.delete(goal);
    }

    @Transactional
    public ContributionResponse contribute(Long goalId, ContributionRequest request) {
        User owner = currentUser.requireUser();
        SavingGoal goal = requireOwned(goalId, owner.getId());
        if (goal.getStatus() == GoalStatus.CANCELLED) throw new ApiException(HttpStatus.CONFLICT, "La meta está cancelada");
        if (request.amount().signum() <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "El aporte debe ser mayor que cero");
        GoalContribution contribution = new GoalContribution();
        contribution.setGoal(goal);
        contribution.setAmount(request.amount());
        contribution.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        GoalContribution saved = contributions.save(contribution);
        if (contributions.sumByGoalId(goalId).compareTo(goal.getTargetAmount()) >= 0) goal.setStatus(GoalStatus.COMPLETED);
        return new ContributionResponse(saved.getId(), saved.getAmount(), saved.getNote(), saved.getContributedAt());
    }

    @Transactional(readOnly = true)
    public List<ContributionResponse> contributions(Long goalId) {
        requireOwned(goalId, currentUser.requireUser().getId());
        return contributions.findByGoalIdOrderByContributedAtDesc(goalId).stream()
            .map(item -> new ContributionResponse(item.getId(), item.getAmount(), item.getNote(), item.getContributedAt())).toList();
    }

    private SavingGoal requireOwned(Long id, Long userId) {
        return goals.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Meta no encontrada"));
    }

    private void apply(SavingGoal goal, GoalRequest request) {
        if (request.targetAmount().signum() <= 0) throw new ApiException(HttpStatus.BAD_REQUEST, "El objetivo debe ser mayor que cero");
        goal.setName(request.name().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setDeadline(request.deadline());
    }

    private GoalResponse response(SavingGoal goal) {
        BigDecimal total = contributions.sumByGoalId(goal.getId());
        BigDecimal percent = total.multiply(BigDecimal.valueOf(100)).divide(goal.getTargetAmount(), 2, RoundingMode.HALF_UP)
            .min(new BigDecimal("100.00"));
        BigDecimal remaining = goal.getTargetAmount().subtract(total).max(BigDecimal.ZERO);
        return new GoalResponse(goal.getId(), goal.getName(), goal.getTargetAmount(), total, remaining, percent, goal.getDeadline(), goal.getStatus());
    }
}
