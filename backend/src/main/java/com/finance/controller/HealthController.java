package com.finance.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
    @GetMapping("/health")
    public String health() {
        return "Backend is running!";
    }

    @GetMapping("/")
    public String root() {
        return "Backend root is running!";
    }
} 