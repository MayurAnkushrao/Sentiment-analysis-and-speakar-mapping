package com.programming.techie.youtubeclone.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileService {

    public String saveFileToLocal(MultipartFile file) {
        try {
            // ✅ Saves to an 'uploads' folder in your project directory
            String uploadDir = System.getProperty("user.dir") + "/uploads/";
            File folder = new File(uploadDir);
            
            if (!folder.exists()) {
                folder.mkdirs();
            }

            String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            String fullPath = Paths.get(uploadDir, fileName).toString();

            file.transferTo(new File(fullPath));

            return fullPath; // This path goes to the DB

        } catch (Exception e) {
            throw new RuntimeException("Local save failed", e);
        }
    }
}