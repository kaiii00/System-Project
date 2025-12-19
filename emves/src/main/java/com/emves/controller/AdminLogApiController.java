package com.emves.controller;

import com.emves.model.Log;
import com.emves.model.Request;
import com.emves.repository.LogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminLogApiController {

    @Autowired
    private LogRepository logRepository;

    @GetMapping("/logs")
    public List<LogResponseDto> getAllLogs() {
        // Fetch logs and sort by newest first
        return logRepository.findAll().stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .map(LogResponseDto::fromLog)
                .collect(Collectors.toList());
    }

    public static class LogResponseDto {
        private Long id;
        private String action;
        private String adminUsername;
        private String timestamp;
        private Long requestId;

        // These fields MUST match the keys in your React code
        private String workerName;
        private String materialName;
        private Integer quantity;

        public static LogResponseDto fromLog(Log log) {
            LogResponseDto dto = new LogResponseDto();
            dto.id = log.getId();
            dto.action = log.getAction();
            dto.adminUsername = log.getAdmin() != null ? log.getAdmin().getUsername() : "System";
            dto.timestamp = log.getTimestamp() != null ? log.getTimestamp().toString() : null;

            // DRILLING DOWN: Log -> Request -> Worker/Material
            Request req = log.getRequest();
            if (req != null) {
                dto.requestId = req.getId();
                dto.quantity = req.getQuantity();

                if (req.getWorker() != null) {
                    dto.workerName = req.getWorker().getUsername();
                } else {
                    dto.workerName = "Unknown Worker";
                }

                if (req.getMaterial() != null) {
                    dto.materialName = req.getMaterial().getName();
                } else {
                    dto.materialName = "Unknown Item";
                }
            }
            return dto;
        }

        // Getters (Required for JSON serialization)
        public Long getId() { return id; }
        public String getAction() { return action; }
        public String getAdminUsername() { return adminUsername; }
        public String getTimestamp() { return timestamp; }
        public Long getRequestId() { return requestId; }
        public String getWorkerName() { return workerName; }
        public String getMaterialName() { return materialName; }
        public Integer getQuantity() { return quantity; }
    }
}