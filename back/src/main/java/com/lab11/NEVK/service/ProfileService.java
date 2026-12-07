package com.lab11.NEVK.service;

import com.lab11.NEVK.dto.ProfileUpdateRequest;
import com.lab11.NEVK.dto.UserResponse;
import com.lab11.NEVK.entity.User;
import com.lab11.NEVK.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ProfileService {
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    public ProfileService(UserRepository userRepository, FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
    }

    public UserResponse getCurrentProfile(String email) {
        return UserResponse.from(findUser(email));
    }

    public UserResponse getProfile(Long id) {
        return UserResponse.from(getUser(id));
    }

    public List<UserResponse> search(String query, String currentEmail) {
        String normalized = query == null ? "" : query.trim().replaceAll("\\s+", " ");
        List<User> users = normalized.isEmpty()
                ? userRepository.findAllByOrderByFirstNameAscLastNameAsc()
                : userRepository.searchByName(normalized);
        return users
                .stream()
                .filter(user -> !user.getEmail().equalsIgnoreCase(currentEmail))
                .map(UserResponse::from)
                .toList();
    }

    public UserResponse updateProfile(String email, ProfileUpdateRequest request) {
        User user = findUser(email);
        if (request.getFirstName() != null) {
            requireNotBlank(request.getFirstName(), "First name");
            user.setFirstName(request.getFirstName().trim());
        }
        if (request.getLastName() != null) {
            requireNotBlank(request.getLastName(), "Last name");
            user.setLastName(request.getLastName().trim());
        }
        if (request.getCity() != null) {
            user.setCity(request.getCity().trim());
        }
        if (request.getBio() != null) {
            user.setBio(request.getBio().trim());
        }
        if (request.getDateOfBirth() != null) {
            user.setDateOfBirth(request.getDateOfBirth());
        }
        return UserResponse.from(userRepository.save(user));
    }

    public UserResponse updateAvatar(String email, MultipartFile image) {
        User user = findUser(email);
        String previousAvatar = user.getAvatarUrl();
        user.setAvatarUrl(fileStorageService.store(image));
        UserResponse response = UserResponse.from(userRepository.save(user));
        fileStorageService.delete(previousAvatar);
        return response;
    }

    public User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public User getUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private void requireNotBlank(String value, String fieldName) {
        if (value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, fieldName + " cannot be blank");
        }
    }
}
