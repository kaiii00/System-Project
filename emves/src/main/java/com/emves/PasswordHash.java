package com.emves; // same as your main app package

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordHash {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String rawPassword = "admin123"; // set your desired password here
        String hashedPassword = encoder.encode(rawPassword);
        System.out.println("BCrypt hash: " + hashedPassword);
    }
}
