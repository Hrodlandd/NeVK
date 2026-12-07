package com.lab11.NEVK.service;

import com.lab11.NEVK.dto.CommentRequest;
import com.lab11.NEVK.dto.CommentResponse;
import com.lab11.NEVK.dto.LikeResponse;
import com.lab11.NEVK.dto.PostResponse;
import com.lab11.NEVK.entity.Post;
import com.lab11.NEVK.entity.PostComment;
import com.lab11.NEVK.entity.PostLike;
import com.lab11.NEVK.entity.User;
import com.lab11.NEVK.repository.PostCommentRepository;
import com.lab11.NEVK.repository.PostLikeRepository;
import com.lab11.NEVK.repository.PostRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PostService {
    private final PostRepository postRepository;
    private final PostLikeRepository likeRepository;
    private final PostCommentRepository commentRepository;
    private final ProfileService profileService;
    private final FileStorageService fileStorageService;

    public PostService(
            PostRepository postRepository,
            PostLikeRepository likeRepository,
            PostCommentRepository commentRepository,
            ProfileService profileService,
            FileStorageService fileStorageService
    ) {
        this.postRepository = postRepository;
        this.likeRepository = likeRepository;
        this.commentRepository = commentRepository;
        this.profileService = profileService;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public PostResponse create(String email, String content, MultipartFile image) {
        String normalizedContent = content == null ? null : content.trim();
        if ((normalizedContent == null || normalizedContent.isEmpty()) && (image == null || image.isEmpty())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A post needs text or an image");
        }
        if (normalizedContent != null && normalizedContent.codePointCount(0, normalizedContent.length()) > 5000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Post text cannot exceed 5000 characters");
        }

        User author = profileService.findUser(email);
        Post post = new Post();
        post.setAuthor(author);
        post.setContent(normalizedContent == null || normalizedContent.isEmpty() ? null : normalizedContent);
        if (image != null && !image.isEmpty()) {
            post.setImageUrl(fileStorageService.store(image));
        }
        return toResponse(postRepository.save(post), author.getId());
    }

    @Transactional(readOnly = true)
    public List<PostResponse> feed(String currentEmail) {
        Long currentUserId = profileService.findUser(currentEmail).getId();
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(post -> toResponse(post, currentUserId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PostResponse> postsByUser(Long userId, String currentEmail) {
        profileService.getProfile(userId);
        Long currentUserId = profileService.findUser(currentEmail).getId();
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(userId).stream()
                .map(post -> toResponse(post, currentUserId))
                .toList();
    }

    @Transactional
    public void delete(Long postId, String email) {
        Post post = findPost(postId);
        if (!post.getAuthor().getEmail().equalsIgnoreCase(email)) {
            throw new org.springframework.security.access.AccessDeniedException("You can only delete your own posts");
        }
        commentRepository.deleteByPostId(postId);
        likeRepository.deleteByPostId(postId);
        fileStorageService.delete(post.getImageUrl());
        postRepository.delete(post);
    }

    @Transactional
    public LikeResponse like(Long postId, String email) {
        Post post = findPost(postId);
        User user = profileService.findUser(email);
        if (!likeRepository.existsByPostIdAndUserId(postId, user.getId())) {
            likeRepository.save(new PostLike(post, user));
        }
        return new LikeResponse(likeRepository.countByPostId(postId), true);
    }

    @Transactional
    public LikeResponse unlike(Long postId, String email) {
        Post post = findPost(postId);
        User user = profileService.findUser(email);
        likeRepository.deleteByPostIdAndUserId(postId, user.getId());
        return new LikeResponse(likeRepository.countByPostId(postId), false);
    }

    @Transactional
    public CommentResponse addComment(Long postId, String email, CommentRequest request) {
        Post post = findPost(postId);
        User author = profileService.findUser(email);
        PostComment comment = new PostComment(post, author, request.getContent().trim());
        return CommentResponse.from(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> comments(Long postId) {
        findPost(postId);
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(CommentResponse::from)
                .toList();
    }

    @Transactional
    public void deleteComment(Long commentId, String email) {
        PostComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));
        if (!comment.getAuthor().getEmail().equalsIgnoreCase(email)) {
            throw new org.springframework.security.access.AccessDeniedException("You can only delete your own comments");
        }
        commentRepository.delete(comment);
    }

    private Post findPost(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
    }

    private PostResponse toResponse(Post post, Long currentUserId) {
        return PostResponse.from(
                post,
                likeRepository.countByPostId(post.getId()),
                commentRepository.countByPostId(post.getId()),
                likeRepository.existsByPostIdAndUserId(post.getId(), currentUserId)
        );
    }
}
