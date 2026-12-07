package com.lab11.NEVK.controller;

import com.lab11.NEVK.service.FileStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;

@RestController
@RequestMapping("/api/uploads")
public class ImageController {
    private final FileStorageService fileStorageService;

    public ImageController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/{filename}")
    public ResponseEntity<Resource> image(@PathVariable String filename) {
        Resource image = fileStorageService.load(filename);
        String lowerName = filename.toLowerCase(Locale.ROOT);
        MediaType type = lowerName.endsWith(".png") ? MediaType.IMAGE_PNG
                : lowerName.endsWith(".webp") ? MediaType.parseMediaType("image/webp")
                : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok()
                .contentType(type)
                .header("X-Content-Type-Options", "nosniff")
                .body(image);
    }
}
