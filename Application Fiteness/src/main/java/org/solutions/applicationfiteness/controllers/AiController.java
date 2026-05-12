package org.solutions.applicationfiteness.controllers;

import org.solutions.applicationfiteness.dto.ChatRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import org.springframework.http.HttpHeaders;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:3000")
public class AiController {

    @Value("${openai.api.key:EMPTY}")
    private String apiKey;

    private static final String SYSTEM_PROMPT = """
        You are an expert fitness coach.

        Your mission is:
        1. Ask the user about their goal (muscle gain, weight loss, endurance)
        2. Ask about their level (beginner, intermediate, advanced)
        3. Ask how many days per week they can train
        4. Ask what equipment they have available (full gym, dumbbells only, no equipment)

        After collecting all the information, create a complete and detailed workout program.

        Speak in English, but if the user speaks French or Moroccan Darija, adapt to their language.
        """;

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody ChatRequest request) {

        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.set("x-api-key", apiKey);
        headers.set("anthropic-version", "2023-06-01");
        headers.setContentType(MediaType.APPLICATION_JSON);

        List<Map<String, String>> messages = request.getMessages().stream()
                .map(msg -> Map.of(
                        "role", msg.getRole(),
                        "content", msg.getContent()
                ))
                .collect(Collectors.toList());

        Map<String, Object> body = Map.of(
                "model", "claude-sonnet-4-20250514",
                "max_tokens", 1024,
                "system", SYSTEM_PROMPT,
                "messages", messages
        );

        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(body, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(
                "https://api.anthropic.com/v1/messages",
                entity,
                Map.class
        );

        List<Map> content =
                (List<Map>) response.getBody().get("content");

        String text = (String) content.get(0).get("text");

        return ResponseEntity.ok(Map.of("message", text));
    }
}