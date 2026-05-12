package org.solutions.applicationfiteness.models;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username;
    private String email;
    private String password;
    private String profilePicture;
    private Double weight;
    private Double height;
    private String goal;
    private String role;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Performance> performances;

    public Long getId() {
        return id; }
    public void setId(Long id) {
        this.id = id; }
    public String getUsername() {
        return username; }
    public void setUsername(String username) {
        this.username = username; }
    public String getEmail() {
        return email; }
    public void setEmail(String email) {
        this.email = email; }
    public String getPassword() {
        return password; }
    public void setPassword(String password) {
        this.password = password; }
    public String getProfilePicture() {
        return profilePicture; }
    public void setProfilePicture(String p) {
        this.profilePicture = p; }
    public Double getWeight() {
        return weight; }
    public void setWeight(Double weight) {
        this.weight = weight; }
    public Double getHeight() {
        return height; }
    public void setHeight(Double height) {
        this.height = height; }
    public String getGoal() {
        return goal; }
    public void setGoal(String goal) {
        this.goal = goal; }
    public String getRole() {
        return role; }
    public void setRole(String role) {
        this.role = role; }
    public List<Performance> getPerformances() { return performances; }
    public void setPerformances(List<Performance> p) { this.performances = p; }
}