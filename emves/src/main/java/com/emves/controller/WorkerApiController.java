package com.emves.controller;

import com.emves.model.*;
import com.emves.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/worker")
public class WorkerApiController {

    @Autowired private UserRepository userRepository;
    @Autowired private RequestRepository requestRepository;
    @Autowired private MaterialRepository materialRepository;

    /**
     * Fetches a summary of requests for the logged-in worker.
     * Fixed: Uses workerId to avoid JPA mapping issues that cause 500 errors.
     */
    @GetMapping("/requests/my-summary")
    public Map<String, Long> getMyRequestSummary(Principal principal) {
        try {
            User worker = userRepository.findByUsername(principal.getName())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

            Map<String, Long> summary = new HashMap<>();
            // Using IDs is significantly more stable for COUNT queries in Spring Data JPA
            summary.put("total", requestRepository.countByWorkerId(worker.getId()));
            summary.put("approved", requestRepository.countByWorkerIdAndStatus(worker.getId(), RequestStatus.APPROVED));
            summary.put("pending", requestRepository.countByWorkerIdAndStatus(worker.getId(), RequestStatus.PENDING));

            return summary;
        } catch (Exception e) {
            // This will print the stack trace to your Java console for debugging
            e.printStackTrace();
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error calculating dashboard stats");
        }
    }

    @GetMapping("/catalog")
    public List<MaterialDto> getMaterialCatalog() {
        return materialRepository.findAll().stream()
                .map(MaterialDto::new)
                .collect(Collectors.toList());
    }

    @GetMapping("/requests")
    public List<RequestResponseDto> getMyRequests(Principal principal) {
        User worker = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

        return requestRepository.findByWorker(worker).stream()
                .map(RequestResponseDto::new)
                .collect(Collectors.toList());
    }

    @PostMapping("/requests")
    public RequestResponseDto createRequest(@RequestBody RequestDto requestDto, Principal principal) {
        User worker = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Worker not found"));

        Material material = materialRepository.findById(requestDto.getMaterialId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Material not found"));

        Request request = new Request();
        request.setWorker(worker);
        request.setMaterial(material);
        request.setQuantity(requestDto.getQuantity());
        request.setStatus(RequestStatus.PENDING);
        request.setRequestedAt(LocalDateTime.now());

        return new RequestResponseDto(requestRepository.save(request));
    }

    // --- Data Transfer Objects (DTOs) ---

    public static class RequestDto {
        private Long materialId;
        private int quantity;
        public Long getMaterialId() { return materialId; }
        public void setMaterialId(Long materialId) { this.materialId = materialId; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }

    public static class RequestResponseDto {
        private Long id;
        private int quantity;
        private String status;
        private LocalDateTime requestedAt;
        private MaterialDto material;

        public RequestResponseDto(Request request) {
            this.id = request.getId();
            this.quantity = request.getQuantity();
            this.status = request.getStatus().name();
            this.requestedAt = request.getRequestedAt();
            this.material = new MaterialDto(request.getMaterial());
        }
        public Long getId() { return id; }
        public int getQuantity() { return quantity; }
        public String getStatus() { return status; }
        public LocalDateTime getRequestedAt() { return requestedAt; }
        public MaterialDto getMaterial() { return material; }
    }

    public static class MaterialDto {
        private Long id;
        private String name;
        private String description;
        private String unit;
        private String imageUrl;
        private String stockStatus;

        public MaterialDto(Material material) {
            this.id = material.getId();
            this.name = material.getName();
            this.description = material.getDescription();
            this.unit = material.getUnit();
            this.imageUrl = material.getImageUrl();

            if (material.getStockQuantity() <= 0) {
                this.stockStatus = "OUT OF STOCK";
            } else if (material.getStockQuantity() <= material.getMinimumStock()) {
                this.stockStatus = "LOW STOCK";
            } else {
                this.stockStatus = "IN STOCK";
            }
        }
        public Long getId() { return id; }
        public String getName() { return name; }
        public String getDescription() { return description; }
        public String getUnit() { return unit; }
        public String getImageUrl() { return imageUrl; }
        public String getStockStatus() { return stockStatus; }
    }
}