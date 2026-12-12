package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.MissionResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MissionResultRepository extends JpaRepository<MissionResult, Long> {
    List<MissionResult> findByMissionIdOrderByIdAsc(Long missionId);
}
