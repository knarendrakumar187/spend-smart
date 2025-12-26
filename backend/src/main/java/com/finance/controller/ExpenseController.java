package com.finance.controller;

import com.finance.dto.ExpenseRequest;
import com.finance.dto.ExpenseResponse;
import com.finance.entity.Expense;
import com.finance.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5180"})
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getExpenses(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) String year,
            Authentication authentication) {

        List<ExpenseResponse> expenses = expenseService.getExpenses();
        return ResponseEntity.ok(expenses);
    }

    @PostMapping
    public ResponseEntity<ExpenseResponse> addExpense(
            @Valid @RequestBody ExpenseRequest request,
            Authentication authentication) {

        ExpenseResponse expense = expenseService.createExpense(request);
        return ResponseEntity.ok(expense);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest request,
            Authentication authentication) {

        ExpenseResponse expense = expenseService.updateExpense(id, request);
        return ResponseEntity.ok(expense);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long id,
            Authentication authentication) {

        expenseService.deleteExpense(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/receipt")
    public ResponseEntity<String> uploadReceipt(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        
        try {
            String receiptPath = expenseService.uploadReceipt(id, file);
            return ResponseEntity.ok(receiptPath);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to upload receipt: " + e.getMessage());
        }
    }

    // Export to CSV functionality not implemented in service
    // @GetMapping("/export")
    // public ResponseEntity<byte[]> exportToCsv(...) { ... }
}