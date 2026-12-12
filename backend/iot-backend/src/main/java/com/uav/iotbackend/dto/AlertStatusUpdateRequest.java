package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AlertStatusUpdateRequest(
        @NotBlank(message = "status không được để trống")
        @Pattern(regexp = "OPEN|ACKNOWLEDGED|RESOLVED|CLOSED",
                message = "status phải là OPEN, ACKNOWLEDGED, RESOLVED hoặc CLOSED")
        String status,

        @Size(max = 500, message = "note tối đa 500 ký tự")
        String note
) {}
