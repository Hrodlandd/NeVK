package com.lab11.NEVK.service;

import com.lab11.NEVK.dto.FriendRequestResponse;
import com.lab11.NEVK.dto.UserResponse;
import com.lab11.NEVK.entity.Friendship;
import com.lab11.NEVK.entity.User;
import com.lab11.NEVK.repository.FriendshipRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FriendshipService {
    private final FriendshipRepository friendshipRepository;
    private final ProfileService profileService;

    public FriendshipService(FriendshipRepository friendshipRepository, ProfileService profileService) {
        this.friendshipRepository = friendshipRepository;
        this.profileService = profileService;
    }

    @Transactional
    public FriendRequestResponse sendRequest(String currentEmail, Long targetId) {
        User requester = profileService.findUser(currentEmail);
        User addressee = profileService.getUser(targetId);
        if (requester.getId().equals(addressee.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot add yourself");
        }
        if (friendshipRepository.findBetweenUsers(requester.getId(), addressee.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A friendship or request already exists");
        }
        return FriendRequestResponse.outgoing(
                friendshipRepository.save(new Friendship(requester, addressee))
        );
    }

    @Transactional
    public void accept(String currentEmail, Long requestId) {
        User currentUser = profileService.findUser(currentEmail);
        Friendship friendship = findRequest(requestId);
        if (!friendship.getAddressee().getId().equals(currentUser.getId())
                || friendship.getStatus() != Friendship.Status.PENDING) {
            throw new AccessDeniedException("This request cannot be accepted by this user");
        }
        friendship.accept();
    }

    @Transactional
    public void reject(String currentEmail, Long requestId) {
        User currentUser = profileService.findUser(currentEmail);
        Friendship friendship = findRequest(requestId);
        boolean participant = friendship.getAddressee().getId().equals(currentUser.getId())
                || friendship.getRequester().getId().equals(currentUser.getId());
        if (!participant || friendship.getStatus() != Friendship.Status.PENDING) {
            throw new AccessDeniedException("This request cannot be cancelled by this user");
        }
        friendshipRepository.delete(friendship);
    }

    @Transactional
    public void removeFriend(String currentEmail, Long otherUserId) {
        User currentUser = profileService.findUser(currentEmail);
        profileService.getUser(otherUserId);
        Friendship friendship = friendshipRepository.findBetweenUsers(currentUser.getId(), otherUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Friendship not found"));
        if (friendship.getStatus() != Friendship.Status.ACCEPTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This relationship is not an accepted friendship");
        }
        friendshipRepository.delete(friendship);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> friends(String currentEmail) {
        User currentUser = profileService.findUser(currentEmail);
        return friendshipRepository.findForUserWithStatus(currentUser.getId(), Friendship.Status.ACCEPTED).stream()
                .map(friendship -> friendship.getRequester().getId().equals(currentUser.getId())
                        ? friendship.getAddressee()
                        : friendship.getRequester())
                .map(UserResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FriendRequestResponse> incoming(String currentEmail) {
        Long currentUserId = profileService.findUser(currentEmail).getId();
        return friendshipRepository
                .findByAddresseeIdAndStatusOrderByCreatedAtDesc(currentUserId, Friendship.Status.PENDING)
                .stream()
                .map(FriendRequestResponse::incoming)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FriendRequestResponse> outgoing(String currentEmail) {
        Long currentUserId = profileService.findUser(currentEmail).getId();
        return friendshipRepository
                .findByRequesterIdAndStatusOrderByCreatedAtDesc(currentUserId, Friendship.Status.PENDING)
                .stream()
                .map(FriendRequestResponse::outgoing)
                .toList();
    }

    private Friendship findRequest(Long requestId) {
        return friendshipRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Friend request not found"));
    }
}
