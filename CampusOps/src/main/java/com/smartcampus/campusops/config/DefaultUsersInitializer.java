package com.smartcampus.campusops.config;

import com.smartcampus.campusops.model.User;
import com.smartcampus.campusops.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DefaultUsersInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    public DefaultUsersInitializer(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        seedAdminUser();
        seedTechnicianUser();
    }

    private void seedAdminUser() {
        final String email = "admin@campus.edu";
        if (userRepository.findByStudentEmail(email) != null) {
            return;
        }

        User admin = new User();
        admin.setFullName("System Admin");
        admin.setStudentEmail(email);
        admin.setStudentId("ADMIN001");
        admin.setContactNumber("0700000000");
        admin.setFaculty("Administration");
        admin.setProgramme("Campus Operations");
        admin.setPassword("240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9");
        admin.setRole("ADMIN");
        admin.setApplicationStatus("APPROVED");
        admin.setAccountStatus("ACTIVE");

        userRepository.save(admin);
    }

    private void seedTechnicianUser() {
        final String email = "technician@campus.edu";
        if (userRepository.findByStudentEmail(email) != null) {
            return;
        }

        User technician = new User();
        technician.setFullName("System Technician");
        technician.setStudentEmail(email);
        technician.setStudentId("TECH001");
        technician.setContactNumber("0710000000");
        technician.setFaculty("Technical Services");
        technician.setProgramme("Maintenance Operations");
        technician.setPassword("3ac40463b419a7de590185c7121f0bfbe411d6168699e8014f521b050b1d6653");
        technician.setRole("TECHNICIAN");
        technician.setApplicationStatus("APPROVED");
        technician.setAccountStatus("ACTIVE");

        userRepository.save(technician);
    }
}
