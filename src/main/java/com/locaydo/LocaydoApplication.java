package com.locaydo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class LocaydoApplication {
    public static void main(String[] args) {
        SpringApplication.run(LocaydoApplication.class, args);
    }
}
