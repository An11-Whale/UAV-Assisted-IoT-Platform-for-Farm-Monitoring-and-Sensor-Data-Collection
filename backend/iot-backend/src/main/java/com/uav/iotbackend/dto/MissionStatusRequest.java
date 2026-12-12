package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record MissionStatusRequest(
        @NotBlank(message = "status không được để trống")
        @Pattern(regexp = "PLANNED|IN_PROGRESS|COMPLETED|FAILED",
                message = "status phải là PLANNED, IN_PROGRESS, COMPLETED hoặc FAILED")
        String status,

        @Size(max = 500, message = "note tối đa 500 ký tự")
        String note
) {}
