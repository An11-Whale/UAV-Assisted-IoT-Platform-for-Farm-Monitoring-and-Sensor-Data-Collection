package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ZoneRequest(
        @NotNull(message = "farmId không được để trống")
        Long farmId,

        @NotBlank(message = "code không được để trống")
        @Size(min = 2, max = 50, message = "code từ 2 đến 50 ký tự")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "code chỉ chứa chữ, số, '-' hoặc '_'")
        String code,

        @NotBlank(message = "name không được để trống")
        @Size(max = 120, message = "name tối đa 120 ký tự")
        String name,

        @Size(max = 80, message = "cropType tối đa 80 ký tự")
        String cropType,

        @Size(max = 500, message = "description tối đa 500 ký tự")
        String description,

        @Pattern(regexp = "ACTIVE|INACTIVE", message = "status phải là ACTIVE hoặc INACTIVE")
        String status
) {}
