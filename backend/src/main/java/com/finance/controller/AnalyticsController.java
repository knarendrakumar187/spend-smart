package com.finance.controller;

import com.finance.entity.User;
import com.finance.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5180"})
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/monthly-summary")
    public ResponseEntity<Map<String, Object>> getMonthlySummary(
            @RequestParam String month,
            @RequestParam String year,
            @AuthenticationPrincipal User user) {
        Map<String, Object> summary = analyticsService.getMonthlySummary(user.getId(), month, year);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/category-breakdown")
    public ResponseEntity<List<Map<String, Object>>> getCategoryBreakdown(
            @RequestParam String month,
            @RequestParam String year,
            @AuthenticationPrincipal User user) {
        List<Map<String, Object>> breakdown = analyticsService.getCategoryBreakdown(user.getId(), month, year);
        return ResponseEntity.ok(breakdown);
    }

    @GetMapping("/monthly-trends")
    public ResponseEntity<List<Map<String, Object>>> getMonthlyTrends(
            @RequestParam(defaultValue = "12") int months,
            @AuthenticationPrincipal User user) {
        List<Map<String, Object>> trends = analyticsService.getMonthlyTrends(user.getId(), months);
        return ResponseEntity.ok(trends);
    }

    @GetMapping("/comparison")
    public ResponseEntity<Map<String, Object>> getExpenseComparison(
            @RequestParam String current,
            @RequestParam String previous,
            @AuthenticationPrincipal User user) {
        Map<String, Object> comparison = analyticsService.getExpenseComparison(user.getId(), current, previous);
        return ResponseEntity.ok(comparison);
    }
}
