package org.solutions.applicationfiteness.controllers; // تأكد أن هاد السطر كيطابق الـ folder اللي فيه الملف

import org.solutions.applicationfiteness.models.Workout;
import org.solutions.applicationfiteness.services.WorkoutService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workouts")
@CrossOrigin(origins = "http://localhost:3000") // هادي ضرورية باش React يقدر يهضر مع Spring Boot
public class WorkoutController {

    @Autowired
    private WorkoutService workoutService;

    @GetMapping("/today")
    public List<Workout> getTodayWorkouts() {
        return workoutService.getDailyProgramme();
    }
}