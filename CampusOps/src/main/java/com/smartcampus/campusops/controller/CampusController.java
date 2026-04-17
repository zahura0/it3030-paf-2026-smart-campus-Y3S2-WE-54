package com.smartcampus.campusops.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CampusController {

    @GetMapping("/")
    public String hello() {
        return "Welcome to Smart Campus Operations Himal Nethmina !";
    }
}