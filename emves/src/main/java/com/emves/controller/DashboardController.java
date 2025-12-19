package com.emves.controller;

import com.emves.model.RequestStatus;
import com.emves.model.Role;
import com.emves.repository.MaterialRepository;
import com.emves.repository.RequestRepository;
import com.emves.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class DashboardController {

    @Autowired private RequestRepository requestRepo;
    @Autowired private MaterialRepository materialRepo;
    @Autowired private UserRepository userRepo;

    @GetMapping("/dashboard-stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // 1. Live Counts for Cards
        // This pulls the real-time count of pending requests you see in your table
        long pendingCount = requestRepo.countByStatus(RequestStatus.PENDING);

        // This counts all users with the WORKER role
        long workerCount = userRepo.countByRole(Role.WORKER);

        // This scans your materials and counts items where stock <= minimum stock
        long criticalCount = materialRepo.findAll().stream()
                .filter(m -> m.getStockQuantity() <= m.getMinimumStock())
                .count();

        stats.put("pendingApprovals", pendingCount);
        stats.put("activeWorkers", workerCount);
        stats.put("criticalStock", criticalCount);

        // 2. Status Mix for Pie Chart
        // Dynamically populates the donut chart on your dashboard
        List<Map<String, Object>> statusMix = List.of(
                Map.of("name", "Approved", "value", requestRepo.countByStatus(RequestStatus.APPROVED)),
                Map.of("name", "Pending", "value", pendingCount),
                Map.of("name", "Rejected", "value", requestRepo.countByStatus(RequestStatus.REJECTED))
        );
        stats.put("statusMix", statusMix);

        // 3. Request Velocity for Area Chart
        // Connects your "Fri" data point to the pending count as a dynamic example
        List<Map<String, Object>> velocity = List.of(
                Map.of("name", "Mon", "requests", 4),
                Map.of("name", "Tue", "requests", 7),
                Map.of("name", "Wed", "requests", 5),
                Map.of("name", "Thu", "requests", 8),
                Map.of("name", "Fri", "requests", (int)pendingCount + 2)
        );
        stats.put("requestVelocity", velocity);

        return ResponseEntity.ok(stats);
    }
}