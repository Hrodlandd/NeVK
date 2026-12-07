package com.lab11.NEVK.controller;

import com.lab11.NEVK.dto.FriendRequestResponse;
import com.lab11.NEVK.dto.UserResponse;
import com.lab11.NEVK.service.FriendshipService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
public class FriendshipController {
    private final FriendshipService friendshipService;

    public FriendshipController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @GetMapping
    public List<UserResponse> friends(@AuthenticationPrincipal String email) {
        return friendshipService.friends(email);
    }

    @GetMapping("/requests/incoming")
    public List<FriendRequestResponse> incoming(@AuthenticationPrincipal String email) {
        return friendshipService.incoming(email);
    }

    @GetMapping("/requests/outgoing")
    public List<FriendRequestResponse> outgoing(@AuthenticationPrincipal String email) {
        return friendshipService.outgoing(email);
    }

    @PostMapping("/{userId}/requests")
    @ResponseStatus(HttpStatus.CREATED)
    public FriendRequestResponse sendRequest(
            @AuthenticationPrincipal String email,
            @PathVariable Long userId
    ) {
        return friendshipService.sendRequest(email, userId);
    }

    @PostMapping("/requests/{requestId}/accept")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void accept(
            @AuthenticationPrincipal String email,
            @PathVariable Long requestId
    ) {
        friendshipService.accept(email, requestId);
    }

    @DeleteMapping("/requests/{requestId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(
            @AuthenticationPrincipal String email,
            @PathVariable Long requestId
    ) {
        friendshipService.reject(email, requestId);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFriend(
            @AuthenticationPrincipal String email,
            @PathVariable Long userId
    ) {
        friendshipService.removeFriend(email, userId);
    }
}
