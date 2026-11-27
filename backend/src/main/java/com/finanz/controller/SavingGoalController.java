package com.finanz.controller;

import com.finanz.dto.ContributionRequest;
import com.finanz.dto.ContributionResponse;
import com.finanz.dto.GoalRequest;
import com.finanz.dto.GoalResponse;
import com.finanz.service.SavingGoalService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/goals")
public class SavingGoalController {
    private final SavingGoalService goals;

    public SavingGoalController(SavingGoalService goals) {
        this.goals = goals;
    }

    @GetMapping
    public List<GoalResponse> list() {
        return goals.list();
    }

    @PostMapping
    public ResponseEntity<GoalResponse> create(@Valid @RequestBody GoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(goals.create(request));
    }

    @PutMapping("/{id}")
    public GoalResponse update(@PathVariable Long id, @Valid @RequestBody GoalRequest request) {
        return goals.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        goals.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/contributions")
    public List<ContributionResponse> contributions(@PathVariable Long id) {
        return goals.contributions(id);
    }

    @PostMapping("/{id}/contributions")
    public ResponseEntity<ContributionResponse> contribute(@PathVariable Long id, @Valid @RequestBody ContributionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(goals.contribute(id, request));
    }
}
