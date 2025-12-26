package com.finance.service;

import com.finance.entity.Budget;
import com.finance.entity.User;
import com.finance.repository.BudgetRepository;
import com.finance.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BudgetService {
    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final AuthService authService;

    public BudgetService(BudgetRepository budgetRepository, ExpenseRepository expenseRepository, AuthService authService) {
        this.budgetRepository = budgetRepository;
        this.expenseRepository = expenseRepository;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public List<Budget> getBudgets(String monthYear) {
        User user = authService.getCurrentUser();
        if (monthYear != null) {
            return budgetRepository.findByUserIdAndMonthYear(user.getId(), monthYear);
        }
        return budgetRepository.findByUserId(user.getId());
    }

    @Transactional
    public Budget createBudget(Budget budget) {
        User user = authService.getCurrentUser();
        if (user == null) {
            throw new RuntimeException("User not authenticated");
        }
        System.out.println("Creating budget for user: " + user.getEmail());
        budget.setUser(user);
        return budgetRepository.save(budget);
    }

    @Transactional
    public Budget updateBudget(Long id, Budget updated) {
        User user = authService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        
        // Ensure user can only update their own budgets
        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }
        
        budget.setCategory(updated.getCategory());
        budget.setAmount(updated.getAmount());
        budget.setMonthYear(updated.getMonthYear());
        return budgetRepository.save(budget);
    }

    @Transactional
    public void deleteBudget(Long id) {
        User user = authService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        
        // Ensure user can only delete their own budgets
        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }
        
        budgetRepository.delete(budget);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getBudgetStatus(String monthYear) {
        User user = authService.getCurrentUser();
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthYear(user.getId(), monthYear);
        
        Map<String, Object> status = new HashMap<>();
        
        for (Budget budget : budgets) {
            BigDecimal spent = expenseRepository.findTotalByUserAndCategoryAndMonth(
                user.getId(), budget.getCategory(), monthYear);
            
            if (spent == null) {
                spent = BigDecimal.ZERO;
            }
            
            Map<String, Object> categoryStatus = new HashMap<>();
            categoryStatus.put("budget", budget.getAmount());
            categoryStatus.put("spent", spent);
            categoryStatus.put("remaining", budget.getAmount().subtract(spent));
            categoryStatus.put("percentage", spent.divide(budget.getAmount(), 2, BigDecimal.ROUND_HALF_UP).multiply(BigDecimal.valueOf(100)));
            
            status.put(budget.getCategory(), categoryStatus);
        }
        
        return status;
    }

    @Transactional
    public Map<String, Budget> createBudgetsFromExpenses(String monthYear) {
        User user = authService.getCurrentUser();
        if (user == null) {
            throw new RuntimeException("User not authenticated");
        }
        
        System.out.println("Creating budgets from expenses for user: " + user.getEmail() + ", month: " + monthYear);
        
        try {
            // Get expenses for the month
            List<Object[]> categoryExpenses = expenseRepository.findCategoryTotalsByUserAndMonth(user.getId(), monthYear);
            System.out.println("Found " + categoryExpenses.size() + " categories with expenses");
            
            Map<String, Budget> createdBudgets = new HashMap<>();
            
            for (Object[] categoryExpense : categoryExpenses) {
                String category = (String) categoryExpense[0];
                BigDecimal totalSpent = (BigDecimal) categoryExpense[1];
                
                System.out.println("Processing category: " + category + ", total spent: " + totalSpent);
                
                // Check if budget already exists for this category and month
                Optional<Budget> existingBudget = budgetRepository.findByUserIdAndCategoryAndMonthYear(
                    user.getId(), category, monthYear);
                
                if (existingBudget.isEmpty()) {
                    // Create budget with 120% of spent amount (giving 20% buffer)
                    BigDecimal budgetAmount = totalSpent.multiply(BigDecimal.valueOf(1.2));
                    
                    Budget budget = new Budget();
                    budget.setCategory(category);
                    budget.setAmount(budgetAmount);
                    budget.setMonthYear(monthYear);
                    budget.setUser(user);
                    budget.setCreatedAt(java.time.LocalDateTime.now());
                    
                    Budget savedBudget = budgetRepository.save(budget);
                    createdBudgets.put(category, savedBudget);
                    System.out.println("Created budget for category: " + category);
                } else {
                    System.out.println("Budget already exists for category: " + category);
                }
            }
            
            System.out.println("Successfully created " + createdBudgets.size() + " budgets");
            return createdBudgets;
        } catch (Exception e) {
            System.err.println("Error creating budgets from expenses: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to create budgets from expenses: " + e.getMessage(), e);
        }
    }
}
