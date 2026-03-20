package com.locaydo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/upload")
public class ImageUploadController {

    private static final String UPLOAD_DIR;

    static {
        String projectDir = System.getProperty("user.dir");
        UPLOAD_DIR = projectDir + File.separator + "uploads" + File.separator + "products" + File.separator;
        new File(UPLOAD_DIR).mkdirs();
        System.out.println("Uploads folder: " + UPLOAD_DIR);
    }

    @PostMapping("/image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "الملف فارغ"));
        }

        String ext = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID().toString() + ext;
        Path dest = Paths.get(UPLOAD_DIR + filename);
        Files.write(dest, file.getBytes());

        String imageUrl = "/uploads/products/" + filename;
        return ResponseEntity.ok(Map.of("url", imageUrl));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return ".jpg";
        String ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
        return List.of(".jpg", ".jpeg", ".png", ".gif", ".webp").contains(ext) ? ext : ".jpg";
    }
}
