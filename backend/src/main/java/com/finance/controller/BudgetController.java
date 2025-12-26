package com.finance.controller;

import com.finance.entity.Budget;
import com.finance.service.BudgetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5180"})
public class BudgetController {
    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping
    public List<Budget> getAllBudgets(@RequestParam(required = false) String monthYear) {
        return budgetService.getBudgets(monthYear);
    }

    @PostMapping
    public Budget createBudget(@RequestBody Budget budget) {
        return budgetService.createBudget(budget);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Budget> updateBudget(@PathVariable Long id, @RequestBody Budget updated) {
        try {
            Budget budget = budgetService.updateBudget(id, updated);
            return ResponseEntity.ok(budget);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(@PathVariable Long id) {
        try {
            budgetService.deleteBudget(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getBudgetStatus(@RequestParam String monthYear) {
        try {
            Map<String, Object> status = budgetService.getBudgetStatus(monthYear);
            return ResponseEntity.ok(status);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/auto-create")
    public ResponseEntity<Map<String, Budget>> createBudgetsFromExpenses(@RequestParam String monthYear) {
        try {
            Map<String, Budget> budgets = budgetService.createBudgetsFromExpenses(monthYear);
            return ResponseEntity.ok(budgets);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
} 