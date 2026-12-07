package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.Friendship;

public record FriendRequestResponse(Long id, UserResponse user, String status) {
    public static FriendRequestResponse incoming(Friendship friendship) {
        return new FriendRequestResponse(
                friendship.getId(),
                UserResponse.from(friendship.getRequester()),
                friendship.getStatus().name()
        );
    }

    public static FriendRequestResponse outgoing(Friendship friendship) {
        return new FriendRequestResponse(
                friendship.getId(),
                UserResponse.from(friendship.getAddressee()),
                friendship.getStatus().name()
        );
    }
}
