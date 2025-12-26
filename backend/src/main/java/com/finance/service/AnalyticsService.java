package com.finance.service;

import com.finance.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@Service
public class AnalyticsService {

    @Autowired
    private ExpenseRepository expenseRepository;

    public Map<String, Object> getMonthlySummary(Long userId, String month, String year) {
        String monthYear = year + "-" + String.format("%02d", Integer.parseInt(month));
        List<Object[]> results = expenseRepository.findMonthlyExpenseSummary(userId, monthYear);
        
        Map<String, Object> summary = new HashMap<>();
        if (!results.isEmpty()) {
            Object[] result = results.get(0);
            summary.put("totalExpenses", result[0]);
            summary.put("transactionCount", result[1]);
        } else {
            summary.put("totalExpenses", 0);
            summary.put("transactionCount", 0);
        }
        
        return summary;
    }

    public List<Map<String, Object>> getCategoryBreakdown(Long userId, String month, String year) {
        String monthYear = year + "-" + String.format("%02d", Integer.parseInt(month));
        List<Object[]> results = expenseRepository.findCategoryBreakdown(userId, monthYear);
        
        List<Map<String, Object>> breakdown = new ArrayList<>();
        for (Object[] result : results) {
            Map<String, Object> item = new HashMap<>();
            item.put("category", result[0]);
            item.put("amount", result[1]);
            breakdown.add(item);
        }
        
        return breakdown;
    }

    public List<Map<String, Object>> getMonthlyTrends(Long userId, int months) {
        List<Object[]> results = expenseRepository.findMonthlyTrends(userId, months);
        
        List<Map<String, Object>> trends = new ArrayList<>();
        for (Object[] result : results) {
            Map<String, Object> trend = new HashMap<>();
            trend.put("month", result[0]);
            trend.put("amount", result[1]);
            trends.add(trend);
        }
        
        return trends;
    }

    public Map<String, Object> getExpenseComparison(Long userId, String current, String previous) {
        List<Object[]> currentResults = expenseRepository.findMonthlyExpenseSummary(userId, current);
        List<Object[]> previousResults = expenseRepository.findMonthlyExpenseSummary(userId, previous);
        
        Map<String, Object> comparison = new HashMap<>();
        
        Double currentTotal = 0.0;
        Double previousTotal = 0.0;
        
        if (!currentResults.isEmpty()) {
            currentTotal = (Double) currentResults.get(0)[0];
        }
        if (!previousResults.isEmpty()) {
            previousTotal = (Double) previousResults.get(0)[0];
        }
        
        comparison.put("currentMonth", current);
        comparison.put("previousMonth", previous);
        comparison.put("currentTotal", currentTotal);
        comparison.put("previousTotal", previousTotal);
        comparison.put("difference", currentTotal - previousTotal);
        comparison.put("percentageChange", previousTotal != 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0);
        
        return comparison;
    }
}
