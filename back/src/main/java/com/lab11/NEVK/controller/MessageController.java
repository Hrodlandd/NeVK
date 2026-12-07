package com.lab11.NEVK.controller;

import com.lab11.NEVK.dto.ConversationResponse;
import com.lab11.NEVK.dto.MessageRequest;
import com.lab11.NEVK.dto.MessageResponse;
import com.lab11.NEVK.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {
    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public List<ConversationResponse> conversations(@AuthenticationPrincipal String email) {
        return messageService.conversations(email);
    }

    @GetMapping("/{userId}")
    public List<MessageResponse> conversation(
            @AuthenticationPrincipal String email,
            @PathVariable Long userId
    ) {
        return messageService.conversation(email, userId);
    }

    @PostMapping("/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse send(
            @AuthenticationPrincipal String email,
            @PathVariable Long userId,
            @Valid @RequestBody MessageRequest request
    ) {
        return messageService.send(email, userId, request);
    }
}
