package com.uav.iotbackend.dto;

import com.uav.iotbackend.entity.Farm;

import java.time.Instant;
import java.util.List;

public record FarmResponse(
        Long id,
        String code,
        String name,
        String location,
        String description,
        Double areaHectares,
        String status,
        Instant createdAt,
        List<ZoneResponse> zones
) {
    public static FarmResponse from(Farm f, List<ZoneResponse> zones) {
        return new FarmResponse(
                f.getId(),
                f.getCode(),
                f.getName(),
                f.getLocation(),
                f.getDescription(),
                f.getAreaHectares(),
                f.getStatus(),
                f.getCreatedAt(),
                zones
        );
    }
}
