package com.emves.dto;

import com.emves.model.Material;
import com.emves.model.Request;

import java.time.LocalDateTime;

public class RequestDTO {

    private Long id;
    private int quantity;
    private String status;
    private LocalDateTime requestedAt;
    private MaterialDTO material;

    // Constructor
    public RequestDTO(Request r) {
        this.id = r.getId();
        this.quantity = r.getQuantity();
        this.status = r.getStatus().name();
        this.requestedAt = r.getRequestedAt();
        if (r.getMaterial() != null) {
            this.material = new MaterialDTO(r.getMaterial());
        }
    }

    // Getters & setters
    public Long getId() { return id; }
    public int getQuantity() { return quantity; }
    public String getStatus() { return status; }
    public LocalDateTime getRequestedAt() { return requestedAt; }
    public MaterialDTO getMaterial() { return material; }

    // Inner DTO for Material
    public static class MaterialDTO {
        private Long id;
        private String name;

        public MaterialDTO(Material m) {
            this.id = m.getId();
            this.name = m.getName();
        }

        public Long getId() { return id; }
        public String getName() { return name; }
    }
}
