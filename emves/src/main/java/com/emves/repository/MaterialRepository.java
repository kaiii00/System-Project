package com.emves.repository;

import com.emves.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {
    // Used to prevent duplicate names regardless of uppercase/lowercase
    boolean existsByNameIgnoreCase(String name);
    Optional<Material> findByNameIgnoreCase(String name);
}