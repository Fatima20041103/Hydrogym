package org.solutions.applicationfiteness.models;

import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "programmes")
public class Programme {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name; // Push / Pull / Legs
    private String description;
    private String level; // Beginner / Intermediate / Advanced

    @OneToMany(mappedBy = "programme", cascade = CascadeType.ALL)
    private List<Exercise> exercises;

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }
    public List<Exercise> getExercises() { return exercises; }
    public void setExercises(List<Exercise> exercises) { this.exercises = exercises; }
}