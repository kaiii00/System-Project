package com.emves.controller;

import com.emves.model.Request;
import com.emves.model.Role;
import com.emves.model.User;
import com.emves.repository.RequestRepository;
import com.emves.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Controller
@RequestMapping("/worker")
public class WorkerController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // -------------------- Thymeleaf Registration --------------------
    @GetMapping("/register")
    public String showRegistrationForm() {
        return "register";
    }

    @PostMapping("/register")
    public String registerWorker(@RequestParam String username,
                                 @RequestParam String password,
                                 @RequestParam String confirmPassword,
                                 Model model) {

        if (username.isEmpty()) {
            model.addAttribute("error", "Username is required.");
            return "register";
        }
        if (password.isEmpty()) {
            model.addAttribute("error", "Password is required.");
            return "register";
        }
        if (!password.equals(confirmPassword)) {
            model.addAttribute("error", "Passwords do not match.");
            return "register";
        }
        if (userRepository.findByUsername(username).isPresent()) {
            model.addAttribute("error", "Username already exists.");
            return "register";
        }

        User worker = new User();
        worker.setUsername(username);
        worker.setPassword(passwordEncoder.encode(password));
        worker.setRole(Role.WORKER);
        userRepository.save(worker);

        model.addAttribute("success", "Worker registered successfully.");
        return "register";
    }

    // -------------------- Registration API (JSON-friendly) --------------------
    @PostMapping("/register/api")
    @ResponseBody
    public String registerWorkerApi(@RequestBody RegistrationDto dto) {

        if (dto.username == null || dto.username.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username is required");
        if (dto.password == null || dto.password.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is required");
        if (!dto.password.equals(dto.confirmPassword)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        if (userRepository.findByUsername(dto.username).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");

        User worker = new User();
        worker.setUsername(dto.username);
        worker.setPassword(passwordEncoder.encode(dto.password));
        worker.setRole(Role.WORKER);
        userRepository.save(worker);

        return "Worker registered successfully";
    }

    public static class RegistrationDto {
        public String username;
        public String password;
        public String confirmPassword;
    }

    // -------------------- Thymeleaf: View My Requests --------------------
    @GetMapping("/my-requests")
    public String viewMyRequests(Model model, Authentication authentication) {
        if (authentication == null) return "redirect:/login";

        User worker = userRepository.findByUsername(authentication.getName())
                .orElse(null);
        if (worker == null) return "redirect:/login";

        List<Request> requests = requestRepository.findByWorker(worker);
        model.addAttribute("requests", requests);
        return "worker/my_requests";
    }

    // -------------------- API: Get My Requests (JSON) --------------------
    @GetMapping("/api/my-requests")
    @ResponseBody
    public List<Request> apiMyRequests(Authentication authentication) {
        if (authentication == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not logged in");

        User worker = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

        return requestRepository.findByWorker(worker);
    }
}
