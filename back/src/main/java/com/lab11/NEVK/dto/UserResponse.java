package com.lab11.NEVK.dto;

import com.lab11.NEVK.entity.User;

import java.time.LocalDate;

public record UserResponse(
        Long id,
        String firstName,
        String lastName,
        String city,
        String bio,
        LocalDate dateOfBirth,
        String avatarUrl
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getCity(),
                user.getBio(),
                user.getDateOfBirth(),
                user.getAvatarUrl()
        );
    }
}
