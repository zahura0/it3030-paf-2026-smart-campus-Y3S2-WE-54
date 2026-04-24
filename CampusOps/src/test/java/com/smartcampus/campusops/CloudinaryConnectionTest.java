package com.smartcampus.campusops;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.Map;


@SpringBootTest
@Import(TestDotenvConfig.class)
public class CloudinaryConnectionTest {

    @Autowired
    private Cloudinary cloudinary;

    @SuppressWarnings("unchecked")
    @Test
    void testCloudinaryConnection() throws Exception {
        // Upload a small dummy file (as a base64 string)
        String dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAn8B9pQn2wAAAABJRU5ErkJggg==";
        Map<String, Object> uploadResult = cloudinary.uploader().upload(dataUrl, ObjectUtils.emptyMap());
        Assertions.assertNotNull(uploadResult.get("url"), "Cloudinary upload failed or not connected");
    }
}
