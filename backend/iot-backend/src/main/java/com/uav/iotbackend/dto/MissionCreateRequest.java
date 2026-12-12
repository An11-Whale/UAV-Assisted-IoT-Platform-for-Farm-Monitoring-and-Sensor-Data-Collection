package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;
import java.util.List;

public record MissionCreateRequest(
        @NotBlank(message = "name không được để trống")
        @Size(max = 100, message = "name tối đa 100 ký tự")
        String name,

        Long farmId,
        String farmName,
        String uavCode,
        OffsetDateTime scheduledAt,

        @NotEmpty(message = "Phải chọn ít nhất 1 waypoint/cảm biến")
        List<WaypointInput> waypoints
) {
    public record WaypointInput(
            @NotBlank(message = "sensorCode không được để trống")
            String sensorCode,
            String sensorName,
            Double latitude,
            Double longitude,
            Double altitude
    ) {}
}
