package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.Message;
import com.lab11.NEVK.entity.User;

import java.time.Instant;

public record ConversationResponse(
        UserResponse user,
        String lastMessage,
        Instant updatedAt
) {
    public static ConversationResponse from(User user, Message latestMessage) {
        return new ConversationResponse(
                UserResponse.from(user),
                latestMessage.getContent(),
                latestMessage.getCreatedAt()
        );
    }
}
