package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.MissionWaypoint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MissionWaypointRepository extends JpaRepository<MissionWaypoint, Long> {
    List<MissionWaypoint> findByMissionIdOrderByWaypointOrderAsc(Long missionId);
}
