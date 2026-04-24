package com.smartcampus.campusops;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.Base64;
import java.util.Map;


@SpringBootTest
@Import(TestDotenvConfig.class)
public class CloudinaryConnectionTest {

    @Autowired
    private Cloudinary cloudinary;

    @Test
    void testCloudinaryConnection() throws Exception {
        // Upload a tiny 1x1 PNG as bytes to avoid data URL parsing differences between SDK versions.
        byte[] imageBytes = Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAn8B9pQn2wAAAABJRU5ErkJggg==");
        Map<String, Object> uploadResult = cloudinary.uploader().upload(imageBytes, ObjectUtils.emptyMap());
        Object uploadedUrl = uploadResult.get("secure_url");
        if (uploadedUrl == null) {
            uploadedUrl = uploadResult.get("url");
        }
        Assertions.assertNotNull(uploadedUrl, "Cloudinary upload failed or not connected");
    }
}
