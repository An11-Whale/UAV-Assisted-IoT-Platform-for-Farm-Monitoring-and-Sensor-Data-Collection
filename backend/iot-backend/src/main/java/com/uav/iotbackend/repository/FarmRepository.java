package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.Farm;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FarmRepository extends JpaRepository<Farm, Long> {
    boolean existsByCode(String code);
    Optional<Farm> findByCode(String code);
}
