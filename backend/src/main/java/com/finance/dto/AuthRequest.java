package com.finance.dto;

/**
 * Request DTO for authentication endpoints
 * Used for both registration and login
 */
public class AuthRequest {
    private String email;
    private String password;
    private String name; // Required for registration

    // Default constructor
    public AuthRequest() {}

    // Getters and Setters
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}