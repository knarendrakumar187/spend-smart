package com.finance.component;

import com.finance.entity.User;
import com.finance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create test user if doesn't exist
        if (!userRepository.findByEmail("test@example.com").isPresent()) {
            User testUser = new User(
                "testuser",
                passwordEncoder.encode("password123"),
                "test@example.com"
            );
            userRepository.save(testUser);
            System.out.println("Test user created: test@example.com / password123");
        }
    }
}
