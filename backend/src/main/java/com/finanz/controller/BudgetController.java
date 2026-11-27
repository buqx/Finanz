package com.finanz.controller;

import com.finanz.dto.AlertResponse;
import com.finanz.dto.BudgetRequest;
import com.finanz.dto.BudgetResponse;
import com.finanz.service.BudgetService;
import jakarta.validation.Valid;
import java.time.YearMonth;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class BudgetController {
    private final BudgetService budgets;

    public BudgetController(BudgetService budgets) {
        this.budgets = budgets;
    }

    @GetMapping("/budgets")
    public List<BudgetResponse> list(@RequestParam(required = false) Integer year, @RequestParam(required = false) Integer month) {
        return budgets.list(year, month);
    }

    @PostMapping("/budgets")
    public ResponseEntity<BudgetResponse> create(@Valid @RequestBody BudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(budgets.create(request));
    }

    @PutMapping("/budgets/{id}")
    public BudgetResponse update(@PathVariable Long id, @Valid @RequestBody BudgetRequest request) {
        return budgets.update(id, request);
    }

    @DeleteMapping("/budgets/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        budgets.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/alerts")
    public List<AlertResponse> alerts(@RequestParam(required = false) Integer year, @RequestParam(required = false) Integer month) {
        YearMonth current = YearMonth.now();
        return budgets.alerts(year == null ? current.getYear() : year, month == null ? current.getMonthValue() : month);
    }
}
