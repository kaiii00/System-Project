package com.emves.controller;

import com.emves.model.Material;
import com.emves.model.Request;
import com.emves.model.RequestStatus;
import com.emves.model.User;
import com.emves.repository.MaterialRepository;
import com.emves.repository.RequestRepository;
import com.emves.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/worker/request")
public class WorkerRequestController {

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private RequestRepository requestRepository;

    @Autowired
    private UserRepository userRepository;

    // Show request form
    @GetMapping("/form")
    public String showRequestForm(Model model) {
        model.addAttribute("materials", materialRepository.findAll());
        return "worker/request_form";
    }

    // Submit request
    @PostMapping("/form")
    public String submitRequest(@RequestParam Long materialId,
                                @RequestParam int quantity,
                                Authentication authentication,
                                Model model) {

        if (authentication == null) return "redirect:/login";

        User worker = userRepository.findByUsername(authentication.getName())
                .orElse(null);

        if (worker == null) return "redirect:/login";

        Material material = materialRepository.findById(materialId).orElse(null);

        if (material == null) {
            model.addAttribute("error", "Invalid material selected");
            model.addAttribute("materials", materialRepository.findAll());
            return "worker/request_form";
        }

        Request request = new Request();
        request.setWorker(worker);
        request.setMaterial(material);
        request.setQuantity(quantity);
        request.setStatus(RequestStatus.PENDING);

        requestRepository.save(request);

        model.addAttribute("success", "Request submitted successfully");
        model.addAttribute("materials", materialRepository.findAll());
        return "worker/request_form";
    }

    // View all requests submitted by worker
    @GetMapping("/my")
    public String viewMyRequests(Authentication authentication, Model model) {

        if (authentication == null) return "redirect:/login";

        User worker = userRepository.findByUsername(authentication.getName())
                .orElse(null);

        if (worker == null) return "redirect:/login";

        List<Request> requests = requestRepository.findByWorker(worker);
        model.addAttribute("requests", requests);

        return "worker/my_requests"; // MUST MATCH FILE NAME
    }
}
