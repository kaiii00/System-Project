package com.emves.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class UserController {

    @GetMapping("/api/me")
    public Map<String, String> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        String role = userDetails.getAuthorities().iterator().next().getAuthority(); // e.g., ROLE_ADMIN
        return Map.of(
                "username", userDetails.getUsername(),
                "role", role.replace("ROLE_", "") // returns ADMIN or WORKER
        );
    }
}
