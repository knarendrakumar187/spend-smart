package com.finance.controller;

import com.finance.entity.Expense;
import com.finance.entity.User;
import com.finance.repository.ExpenseRepository;
import com.finance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5180"})
public class TestController {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/add-sample-expenses")
    public ResponseEntity<String> addSampleExpenses(@RequestParam String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (!userOpt.isPresent()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        User user = userOpt.get();
        
        // Create sample expenses for July 2025
        List<Expense> sampleExpenses = Arrays.asList(
            new Expense(new BigDecimal("250.00"), "Transport", "Bus fare", LocalDate.of(2025, 7, 1), user),
            new Expense(new BigDecimal("150.00"), "Education", "Books", LocalDate.of(2025, 7, 2), user),
            new Expense(new BigDecimal("100.00"), "Food", "Groceries", LocalDate.of(2025, 7, 3), user),
            new Expense(new BigDecimal("75.00"), "Health", "Medicine", LocalDate.of(2025, 7, 4), user),
            new Expense(new BigDecimal("50.00"), "Shopping", "Clothes", LocalDate.of(2025, 7, 5), user),
            new Expense(new BigDecimal("200.00"), "Transport", "Auto fare", LocalDate.of(2025, 7, 10), user),
            new Expense(new BigDecimal("60.00"), "Education", "Course fee", LocalDate.of(2025, 7, 15), user),
            new Expense(new BigDecimal("25.00"), "Food", "Lunch", LocalDate.of(2025, 7, 20), user),
            new Expense(new BigDecimal("50.00"), "Health", "Checkup", LocalDate.of(2025, 7, 25), user)
        );

        // Also add some expenses for previous months to show trends
        List<Expense> previousMonths = Arrays.asList(
            new Expense(new BigDecimal("180.00"), "Transport", "June transport", LocalDate.of(2025, 6, 15), user),
            new Expense(new BigDecimal("120.00"), "Food", "June food", LocalDate.of(2025, 6, 16), user),
            new Expense(new BigDecimal("150.00"), "Transport", "May transport", LocalDate.of(2025, 5, 15), user),
            new Expense(new BigDecimal("200.00"), "Education", "May education", LocalDate.of(2025, 5, 16), user),
            new Expense(new BigDecimal("120.00"), "Transport", "April transport", LocalDate.of(2025, 4, 15), user),
            new Expense(new BigDecimal("80.00"), "Food", "April food", LocalDate.of(2025, 4, 16), user)
        );

        expenseRepository.saveAll(sampleExpenses);
        expenseRepository.saveAll(previousMonths);

        return ResponseEntity.ok("Sample expenses added successfully");
    }
}
