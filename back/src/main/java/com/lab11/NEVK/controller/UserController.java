package com.lab11.NEVK.controller;

import com.lab11.NEVK.dto.ProfileUpdateRequest;
import com.lab11.NEVK.dto.UserResponse;
import com.lab11.NEVK.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final ProfileService profileService;

    public UserController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal String email) {
        return profileService.getCurrentProfile(email);
    }

    @PatchMapping("/me")
    public UserResponse updateMe(
            @AuthenticationPrincipal String email,
            @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return profileService.updateProfile(email, request);
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.OK)
    public UserResponse updateAvatar(
            @AuthenticationPrincipal String email,
            @RequestPart("image") MultipartFile image
    ) {
        return profileService.updateAvatar(email, image);
    }

    @GetMapping("/search")
    public List<UserResponse> search(
            @RequestParam(defaultValue = "") String q,
            @AuthenticationPrincipal String email
    ) {
        return profileService.search(q, email);
    }

    @GetMapping("/{id}")
    public UserResponse profile(@PathVariable Long id) {
        return profileService.getProfile(id);
    }
}
