package com.emves.controller;

import com.emves.model.Material;
import com.emves.model.Request;
import com.emves.model.RequestStatus;
import com.emves.repository.MaterialRepository;
import com.emves.repository.RequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@Controller
public class AdminReportsController {

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @GetMapping("/admin/reports")
    public String viewReports(Model model) {
        List<Request> allRequests = requestRepository.findAll();
        List<Material> allMaterials = materialRepository.findAll();

        long totalRequests = allRequests.size();
        long approvedRequests = allRequests.stream().filter(r -> r.getStatus() == RequestStatus.APPROVED).count();
        long rejectedRequests = allRequests.stream().filter(r -> r.getStatus() == RequestStatus.REJECTED).count();
        long pendingRequests = allRequests.stream().filter(r -> r.getStatus() == RequestStatus.PENDING).count();

        List<Material> lowStockMaterials = allMaterials.stream()
                .filter(m -> m.getStockQuantity() <= m.getMinimumStock())
                .toList();

        model.addAttribute("totalRequests", totalRequests);
        model.addAttribute("approvedRequests", approvedRequests);
        model.addAttribute("rejectedRequests", rejectedRequests);
        model.addAttribute("pendingRequests", pendingRequests);
        model.addAttribute("lowStockMaterials", lowStockMaterials);

        return "admin/reports";
    }
}
