package com.uav.iotbackend.dto;

import com.uav.iotbackend.entity.Zone;

import java.time.Instant;

public record ZoneResponse(
        Long id,
        Long farmId,
        String farmName,
        String code,
        String name,
        String cropType,
        String description,
        String status,
        Instant createdAt
) {
    public static ZoneResponse from(Zone z) {
        return new ZoneResponse(
                z.getId(),
                z.getFarm().getId(),
                z.getFarm().getName(),
                z.getCode(),
                z.getName(),
                z.getCropType(),
                z.getDescription(),
                z.getStatus(),
                z.getCreatedAt()
        );
    }
}
