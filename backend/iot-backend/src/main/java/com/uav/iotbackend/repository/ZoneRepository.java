package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.Zone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ZoneRepository extends JpaRepository<Zone, Long> {
    boolean existsByCode(String code);
    Optional<Zone> findByCode(String code);
    List<Zone> findByFarmIdOrderByIdAsc(Long farmId);
}
