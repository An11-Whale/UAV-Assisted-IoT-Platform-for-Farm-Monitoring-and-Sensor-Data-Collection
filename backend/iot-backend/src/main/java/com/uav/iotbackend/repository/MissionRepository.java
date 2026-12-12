package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.Mission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MissionRepository extends JpaRepository<Mission, Long> {
}
