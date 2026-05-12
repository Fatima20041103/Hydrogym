package org.solutions.applicationfiteness.models;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "workouts")
@Data
public class Workout {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private int sets;
    private int reps;
    private int weight;
    private String status;
}
