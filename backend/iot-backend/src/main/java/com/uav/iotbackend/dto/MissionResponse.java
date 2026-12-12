package com.uav.iotbackend.dto;

import com.uav.iotbackend.entity.Mission;
import com.uav.iotbackend.entity.MissionNote;
import com.uav.iotbackend.entity.MissionResult;
import com.uav.iotbackend.entity.MissionWaypoint;

import java.time.Instant;
import java.util.List;

public record MissionResponse(
        Long id,
        String code,
        String name,
        Long farmId,
        String farmName,
        String uavId,
        String status,
        Integer progress,
        Instant scheduledAt,
        Instant createdAt,
        Instant startedAt,
        Instant finishedAt,
        List<MissionWaypoint> waypoints,
        List<MissionNote> notes,
        List<MissionResult> results
) {
    public static MissionResponse from(Mission m,
                                       List<MissionWaypoint> waypoints,
                                       List<MissionNote> notes,
                                       List<MissionResult> results) {
        return new MissionResponse(
                m.getId(),
                "MSN-" + m.getId(),
                m.getName(),
                m.getFarmId(),
                m.getFarmName(),
                m.getUavCode() != null ? m.getUavCode() : "UAV-AGRI-01",
                m.getStatus(),
                m.getProgress() != null ? m.getProgress() : 0,
                m.getScheduledAt(),
                m.getCreatedAt(),
                m.getStartedAt(),
                m.getFinishedAt(),
                waypoints,
                notes,
                results
        );
    }
}
