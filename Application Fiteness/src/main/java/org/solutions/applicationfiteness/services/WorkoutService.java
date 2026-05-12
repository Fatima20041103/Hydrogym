package org.solutions.applicationfiteness.services;

import org.solutions.applicationfiteness.Repository.WorkoutRepository;
import org.solutions.applicationfiteness.models.Workout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorkoutService {

    @Autowired
    // هنا كان الغلط: خاصك تكتب WorkoutRepository (السمية ديال الـ Interface ديالك)
    private WorkoutRepository workoutRepository;

    public List<Workout> getDailyProgramme() {
        // دابا findAll() غتخدم حيت workoutRepository نوعها هو WorkoutRepository
        return workoutRepository.findAll();
    }
}