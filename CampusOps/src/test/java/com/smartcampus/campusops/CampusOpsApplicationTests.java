package com.smartcampus.campusops;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;


@SpringBootTest
@Import(TestDotenvConfig.class)
class CampusOpsApplicationTests {

    @Test
    void contextLoads() {
    }

}
