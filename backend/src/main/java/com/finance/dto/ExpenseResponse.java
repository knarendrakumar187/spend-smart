package com.finance.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseResponse {
    private String id;
    private String category;
    private BigDecimal amount;
    private LocalDate date;
    private String description;
    private String receiptUrl;
    private String userId;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getReceiptUrl() { return receiptUrl; }
    public void setReceiptUrl(String receiptUrl) { this.receiptUrl = receiptUrl; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
}
