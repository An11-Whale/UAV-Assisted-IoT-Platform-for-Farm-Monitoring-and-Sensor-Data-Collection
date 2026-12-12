package com.uav.iotbackend.dto;

import com.uav.iotbackend.entity.Alert;
import com.uav.iotbackend.entity.AlertHistory;

import java.time.Instant;
import java.util.List;

public record AlertResponse(
        Long id,
        Long deviceId,
        String deviceCode,
        String zone,
        String ruleType,
        String metricType,
        String severity,
        String status,
        String message,
        Double triggeredValue,
        Instant createdAt,
        Instant updatedAt,
        Instant closedAt,
        List<AlertHistory> history
) {
    public static AlertResponse from(Alert a, List<AlertHistory> history) {
        return new AlertResponse(
                a.getId(),
                a.getDeviceId(),
                a.getDeviceCode(),
                a.getZone(),
                a.getRuleType(),
                a.getMetricType(),
                a.getSeverity(),
                a.getStatus(),
                a.getMessage(),
                a.getTriggeredValue(),
                a.getCreatedAt(),
                a.getUpdatedAt(),
                a.getClosedAt(),
                history
        );
    }
}
