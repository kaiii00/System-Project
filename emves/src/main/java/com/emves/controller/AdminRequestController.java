package com.emves.controller;

import com.emves.model.Log;
import com.emves.model.Request;
import com.emves.model.RequestStatus;
import com.emves.model.User;
import com.emves.repository.LogRepository;
import com.emves.repository.RequestRepository;
import com.emves.repository.MaterialRepository;
import com.emves.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@Controller
@RequestMapping("/admin/requests")
public class AdminRequestController {

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private LogRepository logRepository;

    @Autowired
    private UserRepository userRepository;

    // View all pending requests
    @GetMapping
    public String viewPendingRequests(Model model) {
        List<Request> pendingRequests = requestRepository.findAll().stream()
                .filter(r -> r.getStatus() == RequestStatus.PENDING)
                .toList();
        model.addAttribute("requests", pendingRequests);
        return "admin/pending_requests";
    }

    // Approve a request
    @PostMapping("/approve/{id}")
    public String approveRequest(@PathVariable Long id, Authentication authentication) {
        Request request = requestRepository.findById(id).orElse(null);
        if(request != null && request.getStatus() == RequestStatus.PENDING) {
            request.setStatus(RequestStatus.APPROVED);
            request.setApprovedAt(LocalDateTime.now());

            // Deduct from inventory
            request.getMaterial().setStockQuantity(
                    request.getMaterial().getStockQuantity() - request.getQuantity()
            );
            materialRepository.save(request.getMaterial());
            requestRepository.save(request);

            // Save log
            Log log = new Log();
            log.setAction("Approved request");
            log.setRequest(request);
            User admin = userRepository.findByUsername(authentication.getName()).orElse(null);
            log.setAdmin(admin);
            logRepository.save(log);
        }
        return "redirect:/admin/requests";
    }

    // Reject a request
    @PostMapping("/reject/{id}")
    public String rejectRequest(@PathVariable Long id, Authentication authentication) {
        Request request = requestRepository.findById(id).orElse(null);
        if(request != null && request.getStatus() == RequestStatus.PENDING) {
            request.setStatus(RequestStatus.REJECTED);
            request.setApprovedAt(LocalDateTime.now());
            requestRepository.save(request);

            // Save log
            Log log = new Log();
            log.setAction("Rejected request");
            log.setRequest(request);
            User admin = userRepository.findByUsername(authentication.getName()).orElse(null);
            log.setAdmin(admin);
            logRepository.save(log);
        }
        return "redirect:/admin/requests";
    }

    // --------------------------
    // NEW: View Admin Logs
    // --------------------------
    @GetMapping("/logs")
    public String viewLogs(Model model) {
        List<Log> logs = logRepository.findAll().stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp())) // newest first
                .toList();
        model.addAttribute("logs", logs);
        return "admin/logs"; // maps to admin/logs.html
    }
}
