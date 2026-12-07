package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.PostComment;

import java.time.Instant;

public record CommentResponse(
        Long id,
        UserResponse author,
        String content,
        Instant createdAt
) {
    public static CommentResponse from(PostComment comment) {
        return new CommentResponse(
                comment.getId(),
                UserResponse.from(comment.getAuthor()),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}
