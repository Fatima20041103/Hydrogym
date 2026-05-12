package org.solutions.applicationfiteness.dto;

import lombok.Data;

@Data
public class ChatMessage {
    private String role; // "user" or "assistant"
    private String content;
}
