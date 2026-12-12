package com.uav.iotbackend.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AlertRuleRequest(
        @NotBlank(message = "metricType không được để trống")
        @Pattern(regexp = "TEMPERATURE|HUMIDITY|LIGHT|PH|SOIL_MOISTURE|WATER_LEVEL",
                message = "metricType phải là TEMPERATURE, HUMIDITY, LIGHT, PH, SOIL_MOISTURE hoặc WATER_LEVEL")
        String metricType,

        Double minValue,
        Double maxValue,

        @Min(value = 1, message = "offlineTimeoutMinutes tối thiểu 1 phút")
        Integer offlineTimeoutMinutes,

        @DecimalMin(value = "0.0", message = "lowBatteryPct từ 0 đến 100")
        @DecimalMax(value = "100.0", message = "lowBatteryPct từ 0 đến 100")
        Double lowBatteryPct,

        Boolean emailEnabled,

        @Email(message = "recipientEmail không hợp lệ")
        String recipientEmail,

        Boolean enabled
) {}
