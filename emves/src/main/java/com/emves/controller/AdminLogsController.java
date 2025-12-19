package com.emves.controller;

import com.emves.repository.LogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class AdminLogsController {

    @Autowired
    private LogRepository logRepository;

    @GetMapping("/admin/logs")
    public String viewLogs(Model model) {
        model.addAttribute("logs", logRepository.findAll());
        return "admin/logs";
    }
}
