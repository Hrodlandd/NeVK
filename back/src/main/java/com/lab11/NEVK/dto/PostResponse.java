package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.Post;

import java.time.Instant;

public record PostResponse(
        Long id,
        UserResponse author,
        String content,
        String imageUrl,
        Instant createdAt,
        long likeCount,
        long commentCount,
        boolean likedByMe
) {
    public static PostResponse from(
            Post post, long likeCount, long commentCount, boolean likedByMe
    ) {
        return new PostResponse(
                post.getId(),
                UserResponse.from(post.getAuthor()),
                post.getContent(),
                post.getImageUrl(),
                post.getCreatedAt(),
                likeCount,
                commentCount,
                likedByMe
        );
    }
}
