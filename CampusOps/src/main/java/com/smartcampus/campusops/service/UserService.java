package com.smartcampus.campusops.service;

import com.cloudinary.Cloudinary;
import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private Cloudinary cloudinary;

    public User registerUser(User user, MultipartFile idCardImage) throws IOException {
        // Upload image to Cloudinary
        @SuppressWarnings("unchecked")
        Map<String, Object> uploadResult = cloudinary.uploader().upload(idCardImage.getBytes(), Map.of());
        String imageUrl = uploadResult.get("secure_url").toString();
        user.setIdCardUrl(imageUrl);
        return userRepository.save(user);
    }

    public User login(String email, String password) {
        User user = userRepository.findByStudentEmail(email);
        if (user != null && user.getPassword().equals(password)) {
            return user;
        }
        return null;
    }
}
