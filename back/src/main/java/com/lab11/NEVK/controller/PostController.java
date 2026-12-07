package com.lab11.NEVK.controller;

import com.lab11.NEVK.dto.CommentRequest;
import com.lab11.NEVK.dto.CommentResponse;
import com.lab11.NEVK.dto.LikeResponse;
import com.lab11.NEVK.dto.PostResponse;
import com.lab11.NEVK.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PostController {
    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping("/posts")
    public List<PostResponse> feed(@AuthenticationPrincipal String email) {
        return postService.feed(email);
    }

    @PostMapping(value = "/posts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse create(
            @AuthenticationPrincipal String email,
            @RequestParam(name = "content", required = false) String content,
            @RequestPart(name = "image", required = false) MultipartFile image
    ) {
        return postService.create(email, content, image);
    }

    @GetMapping("/users/{userId}/posts")
    public List<PostResponse> postsByUser(
            @PathVariable Long userId,
            @AuthenticationPrincipal String email
    ) {
        return postService.postsByUser(userId, email);
    }

    @DeleteMapping("/posts/{postId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long postId, @AuthenticationPrincipal String email) {
        postService.delete(postId, email);
    }

    @PutMapping("/posts/{postId}/like")
    public LikeResponse like(@PathVariable Long postId, @AuthenticationPrincipal String email) {
        return postService.like(postId, email);
    }

    @DeleteMapping("/posts/{postId}/like")
    public LikeResponse unlike(@PathVariable Long postId, @AuthenticationPrincipal String email) {
        return postService.unlike(postId, email);
    }

    @GetMapping("/posts/{postId}/comments")
    public List<CommentResponse> comments(@PathVariable Long postId) {
        return postService.comments(postId);
    }

    @PostMapping("/posts/{postId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse addComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal String email,
            @Valid @RequestBody CommentRequest request
    ) {
        return postService.addComment(postId, email, request);
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable Long commentId, @AuthenticationPrincipal String email) {
        postService.deleteComment(commentId, email);
    }
}
