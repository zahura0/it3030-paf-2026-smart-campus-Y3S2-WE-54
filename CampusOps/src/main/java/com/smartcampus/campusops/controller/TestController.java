package com.smartcampus.campusops.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import com.smartcampus.campusops.repository.TestRepository;
import com.smartcampus.campusops.model.Test;

@RestController
public class TestController {
    @Autowired
    private TestRepository repo;

    @GetMapping("/test")
    public List<Test> getAll() {
        return repo.findAll();
    }
}