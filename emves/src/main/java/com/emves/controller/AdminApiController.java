package com.emves.controller;

import com.emves.model.*;
import com.emves.repository.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.*;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class AdminApiController {

    @Autowired private MaterialRepository materialRepository;
    @Autowired private RequestRepository requestRepository;
    @Autowired private LogRepository logRepository;
    @Autowired private UserRepository userRepository;

    private final String UPLOAD_DIR = "uploads/";

    @GetMapping("/inventory/alerts")
    public List<StockAlertDto> getStockAlerts() {
        return materialRepository.findAll().stream()
                .filter(m -> m.getStockQuantity() <= m.getMinimumStock())
                .map(StockAlertDto::new)
                .collect(Collectors.toList());
    }

    @GetMapping("/logs/recent")
    public List<Map<String, Object>> getRecentLogs() {
        return logRepository.findAll().stream()
                .sorted((a, b) -> {
                    if (a.getTimestamp() == null || b.getTimestamp() == null) return 0;
                    return b.getTimestamp().compareTo(a.getTimestamp());
                })
                .limit(10)
                .map(log -> {
                    Map<String, Object> logMap = new HashMap<>();
                    String action = log.getAction() != null ? log.getAction() : "ACTION";
                    if (log.getRequest() != null && log.getRequest().getMaterial() != null) {
                        action += ": " + log.getRequest().getMaterial().getName();
                    }
                    logMap.put("detail", action);
                    logMap.put("user", (log.getAdmin() != null) ? log.getAdmin().getUsername() : "System");
                    logMap.put("time", (log.getTimestamp() != null) ? log.getTimestamp().toString() : "");
                    logMap.put("status", "LOGGED");
                    return logMap;
                }).collect(Collectors.toList());
    }

    @PutMapping("/materials/{id}/upload-image")
    public Material uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        return materialRepository.findById(id).map(material -> {
            try {
                Path uploadPath = Paths.get(UPLOAD_DIR);
                if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);

                String fileName = id + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                material.setImageUrl("/uploads/" + fileName);
                return materialRepository.save(material);
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "File system error");
            }
        }).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/materials")
    public List<Material> getAllMaterials() {
        return materialRepository.findAll();
    }

    @PostMapping("/materials")
    public Material addMaterial(@Valid @RequestBody Material material) {
        if (materialRepository.existsByNameIgnoreCase(material.getName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Material already exists.");
        }
        return materialRepository.save(material);
    }

    @PutMapping("/materials/{id}")
    public Material updateMaterial(@PathVariable Long id, @Valid @RequestBody Material updated) {
        return materialRepository.findById(id)
                .map(material -> {
                    material.setName(updated.getName());
                    material.setDescription(updated.getDescription());
                    material.setUnit(updated.getUnit());
                    material.setStockQuantity(updated.getStockQuantity());
                    material.setMinimumStock(updated.getMinimumStock());
                    return materialRepository.save(material);
                })
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @DeleteMapping("/materials/{id}")
    public Map<String, String> deleteMaterial(@PathVariable Long id) {
        if (!materialRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        materialRepository.deleteById(id);
        return Map.of("message", "Deleted successfully");
    }

    @GetMapping("/requests/pending")
    public List<Request> getPendingRequests() {
        return requestRepository.findByStatus(RequestStatus.PENDING);
    }

    // --- UPDATED METHOD ONLY ---
    @PutMapping("/requests/{id}/status")
    public Request updateRequestStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate, Principal principal) {
        Request request = requestRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        User admin = userRepository.findByUsername(principal.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        try {
            RequestStatus newStatus = RequestStatus.valueOf(statusUpdate.get("status").toUpperCase());

            // Check stock ONLY if we are moving to APPROVED from a different state
            if (newStatus == RequestStatus.APPROVED && request.getStatus() != RequestStatus.APPROVED) {
                Material material = request.getMaterial();
                if (material != null) {
                    // THE GUARD RAIL: Prevent the 500 error by checking stock first
                    if (material.getStockQuantity() < request.getQuantity()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient stock! Available: " + material.getStockQuantity());
                    }
                    material.setStockQuantity(material.getStockQuantity() - request.getQuantity());
                    materialRepository.save(material);
                }
            }

            request.setStatus(newStatus);
            Request savedRequest = requestRepository.save(request);

            Log auditLog = new Log();
            auditLog.setAction(newStatus.name() + " REQUEST");
            auditLog.setAdmin(admin);
            auditLog.setRequest(savedRequest);
            auditLog.setTimestamp(LocalDateTime.now());
            logRepository.save(auditLog);

            return savedRequest;
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status value");
        }
    }

    public static class StockAlertDto {
        private String name;
        private int currentStock;
        private int minStock;
        private String severity;

        public StockAlertDto(Material m) {
            this.name = m.getName();
            this.currentStock = m.getStockQuantity();
            this.minStock = m.getMinimumStock();
            this.severity = (m.getStockQuantity() <= 0) ? "CRITICAL" : "WARNING";
        }
        public String getName() { return name; }
        public int getCurrentStock() { return currentStock; }
        public int getMinStock() { return minStock; }
        public String getSeverity() { return severity; }
    }
}