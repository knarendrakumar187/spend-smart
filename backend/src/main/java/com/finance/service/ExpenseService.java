package com.finance.service;

import com.finance.dto.ExpenseRequest;
import com.finance.dto.ExpenseResponse;
import com.finance.entity.Expense;
import com.finance.entity.User;
import com.finance.repository.ExpenseRepository;
import com.finance.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ExpenseService {
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository, AuthService authService) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request) {
        User user = authService.getCurrentUser();
        Expense expense = new Expense();
        expense.setCategory(request.getCategory());
        expense.setAmount(request.getAmount());
        expense.setExpenseDate(request.getDate());
        expense.setDescription(request.getDescription());
        expense.setReceiptPath(request.getReceiptUrl());
        expense.setUser(user);
        expense.setCreatedAt(java.time.LocalDateTime.now());

        Expense savedExpense = expenseRepository.save(expense);
        return convertToResponse(savedExpense);
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses() {
        User user = authService.getCurrentUser();
        return expenseRepository.findByUserIdOrderByExpenseDateDesc(user.getId())
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getExpense(Long id) {
        User user = authService.getCurrentUser();
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }
        return convertToResponse(expense);
    }

    @Transactional
    public ExpenseResponse updateExpense(Long id, ExpenseRequest request) {
        User user = authService.getCurrentUser();
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }
        expense.setCategory(request.getCategory());
        expense.setAmount(request.getAmount());
        expense.setExpenseDate(request.getDate());
        expense.setDescription(request.getDescription());
        expense.setReceiptPath(request.getReceiptUrl());
        expense.setCreatedAt(java.time.LocalDateTime.now());
        Expense savedExpense = expenseRepository.save(expense);
        return convertToResponse(savedExpense);
    }

    @Transactional
    public void deleteExpense(Long id) {
        User user = authService.getCurrentUser();
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }
        expenseRepository.delete(expense);
    }

    @Transactional
    public String uploadReceipt(Long expenseId, MultipartFile file) throws IOException {
        User user = authService.getCurrentUser();
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        if (!expense.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access");
        }

        // Create uploads directory if it doesn't exist
        Path uploadDir = Paths.get("uploads/receipts");
        Files.createDirectories(uploadDir);

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf("."))
            : ".jpg";
        String filename = "receipt_" + expenseId + "_" + UUID.randomUUID() + extension;
        
        // Save file
        Path filePath = uploadDir.resolve(filename);
        Files.copy(file.getInputStream(), filePath);
        
        // Update expense with receipt path
        expense.setReceiptPath("/uploads/receipts/" + filename);
        expenseRepository.save(expense);
        
        return "/uploads/receipts/" + filename;
    }

    private ExpenseResponse convertToResponse(Expense expense) {
        ExpenseResponse response = new ExpenseResponse();
        response.setId(expense.getId().toString());
        response.setCategory(expense.getCategory());
        response.setAmount(expense.getAmount());
        response.setDate(expense.getExpenseDate());
        response.setDescription(expense.getDescription());
        response.setReceiptUrl(expense.getReceiptPath());
        response.setUserId(expense.getUser().getId().toString());
        return response;
    }
}
