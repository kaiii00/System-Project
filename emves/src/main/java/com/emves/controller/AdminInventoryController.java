package com.emves.controller;

import com.emves.model.Material;
import com.emves.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/admin/materials")
public class AdminInventoryController {

    @Autowired
    private MaterialRepository materialRepository;

    // -------------------- View all materials --------------------
    @GetMapping
    public String viewMaterials(Model model) {
        List<Material> materials = materialRepository.findAll();
        model.addAttribute("materials", materials);

        // Low-stock items
        List<Material> lowStock = materials.stream()
                .filter(m -> m.getStockQuantity() <= m.getMinimumStock())
                .toList();
        model.addAttribute("lowStock", lowStock);

        return "admin/materials";
    }

    // -------------------- Show add material form --------------------
    @GetMapping("/add")
    public String addMaterialForm(Model model) {
        model.addAttribute("material", new Material());
        return "admin/add_material";
    }

    // -------------------- Save new material --------------------
    @PostMapping("/add")
    public String saveNewMaterial(@ModelAttribute Material material) {
        materialRepository.save(material);
        return "redirect:/admin/materials";
    }

    // -------------------- Show edit material form --------------------
    @GetMapping("/edit/{id}")
    public String editMaterialForm(@PathVariable Long id, Model model) {
        Material material = materialRepository.findById(id).orElse(null);
        if (material == null) return "redirect:/admin/materials";

        model.addAttribute("material", material);
        return "admin/edit_material";
    }

    // -------------------- Update material --------------------
    @PostMapping("/edit/{id}")
    public String updateMaterial(@PathVariable Long id,
                                 @RequestParam String name,
                                 @RequestParam String description,
                                 @RequestParam String unit,
                                 @RequestParam int stockQuantity,
                                 @RequestParam int minimumStock) {

        Material material = materialRepository.findById(id).orElse(null);
        if (material != null) {
            material.setName(name);
            material.setDescription(description);
            material.setUnit(unit);
            material.setStockQuantity(stockQuantity);
            material.setMinimumStock(minimumStock);
            materialRepository.save(material);
        }

        return "redirect:/admin/materials";
    }

    // -------------------- Delete material --------------------
    @PostMapping("/delete/{id}")
    public String deleteMaterial(@PathVariable Long id) {
        Material material = materialRepository.findById(id).orElse(null);
        if (material != null) {
            materialRepository.delete(material);
        }
        return "redirect:/admin/materials";
    }
}
