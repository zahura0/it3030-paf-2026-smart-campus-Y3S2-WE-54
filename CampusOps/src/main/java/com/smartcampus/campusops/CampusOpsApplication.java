package com.smartcampus.campusops;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.smartcampus.campusops.config.CloudinaryProperties;
import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.smartcampus.campusops.config.CloudinaryProperties;

@SpringBootApplication
@EnableConfigurationProperties(CloudinaryProperties.class)
public class CampusOpsApplication {

    public static void main(String[] args) {
        // Load .env file before Spring starts
        Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
        dotenv.entries().forEach(entry -> System.setProperty(entry.getKey(), entry.getValue()));
        SpringApplication.run(CampusOpsApplication.class, args);
    }

}
