package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.Message;

import java.time.Instant;

public record MessageResponse(
        Long id,
        UserResponse sender,
        UserResponse receiver,
        String content,
        Instant createdAt
) {
    public static MessageResponse from(Message message) {
        return new MessageResponse(
                message.getId(),
                UserResponse.from(message.getSender()),
                UserResponse.from(message.getReceiver()),
                message.getContent(),
                message.getCreatedAt()
        );
    }
}
