package com.lab11.NEVK.service;

import com.lab11.NEVK.dto.ConversationResponse;
import com.lab11.NEVK.dto.MessageRequest;
import com.lab11.NEVK.dto.MessageResponse;
import com.lab11.NEVK.entity.Message;
import com.lab11.NEVK.entity.User;
import com.lab11.NEVK.repository.MessageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MessageService {
    private final MessageRepository messageRepository;
    private final ProfileService profileService;

    public MessageService(MessageRepository messageRepository, ProfileService profileService) {
        this.messageRepository = messageRepository;
        this.profileService = profileService;
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> conversations(String currentEmail) {
        User currentUser = profileService.findUser(currentEmail);
        Map<Long, ConversationResponse> conversations = new LinkedHashMap<>();

        for (Message message : messageRepository.findAllForUser(currentUser.getId())) {
            User otherUser = message.getSender().getId().equals(currentUser.getId())
                    ? message.getReceiver()
                    : message.getSender();
            conversations.putIfAbsent(
                    otherUser.getId(),
                    ConversationResponse.from(otherUser, message)
            );
        }
        return new ArrayList<>(conversations.values());
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> conversation(String currentEmail, Long otherUserId) {
        User currentUser = profileService.findUser(currentEmail);
        User otherUser = requireOtherUser(currentUser, otherUserId);
        return messageRepository.findConversation(currentUser.getId(), otherUser.getId())
                .stream()
                .map(MessageResponse::from)
                .toList();
    }

    @Transactional
    public MessageResponse send(String currentEmail, Long receiverId, MessageRequest request) {
        User sender = profileService.findUser(currentEmail);
        User receiver = requireOtherUser(sender, receiverId);
        Message message = new Message(sender, receiver, request.content().trim());
        return MessageResponse.from(messageRepository.save(message));
    }

    private User requireOtherUser(User currentUser, Long otherUserId) {
        if (currentUser.getId().equals(otherUserId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot message yourself");
        }
        return profileService.getUser(otherUserId);
    }
}
