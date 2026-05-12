package org.solutions.applicationfiteness.dto;

public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private Double weight;
    private Double height;
    private String goal;

    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public Double getWeight() { return weight; }
    public Double getHeight() { return height; }
    public String getGoal() { return goal; }
}