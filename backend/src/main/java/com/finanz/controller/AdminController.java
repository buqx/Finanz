package com.finanz.controller;

import com.finanz.dto.AdminMetricsResponse;
import com.finanz.dto.CategoryRequest;
import com.finanz.dto.CategoryResponse;
import com.finanz.service.AdminMetricsService;
import com.finanz.service.CategoryService;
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
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminMetricsService metrics;
    private final CategoryService categories;

    public AdminController(AdminMetricsService metrics, CategoryService categories) {
        this.metrics = metrics;
        this.categories = categories;
    }

    @GetMapping("/metrics")
    public AdminMetricsResponse metrics() {
        return metrics.metrics();
    }

    @GetMapping("/categories")
    public List<CategoryResponse> categories() {
        return categories.listDefault();
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categories.createDefault(request));
    }

    @PutMapping("/categories/{id}")
    public CategoryResponse updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return categories.updateDefault(id, request);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categories.deleteDefault(id);
        return ResponseEntity.noContent().build();
    }
}
