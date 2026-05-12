package org.solutions.applicationfiteness.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class AiService {

    @Value("${openai.api.key}")
    private String apiKey;

    public String getSuggestion() {
        if (apiKey == null || apiKey.isEmpty()) {
            return "Please configure your OpenAI API Key in application.properties";
        }

        WebClient webClient = WebClient.builder()
                .baseUrl("https://api.openai.com/v1/chat/completions")
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .defaultHeader("Content-Type", "application/json") // زيدي هاد السطر ضروري
                .build();

        String body = """
        {
          "model":"gpt-4o-mini",
          "messages":[
            {
              "role":"user",
              "content":"Give me a short fitness suggestion for muscle gain"
            }
          ]
        }
        """;

        try {
            return webClient.post()
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
        } catch (Exception e) {
            return "Error calling AI: " + e.getMessage();
        }
    }
}