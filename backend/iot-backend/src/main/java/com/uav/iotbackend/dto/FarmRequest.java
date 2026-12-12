package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record FarmRequest(
        @NotBlank(message = "code không được để trống")
        @Size(min = 2, max = 50, message = "code từ 2 đến 50 ký tự")
        @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "code chỉ chứa chữ, số, '-' hoặc '_'")
        String code,

        @NotBlank(message = "name không được để trống")
        @Size(max = 120, message = "name tối đa 120 ký tự")
        String name,

        @Size(max = 200, message = "location tối đa 200 ký tự")
        String location,

        @Size(max = 500, message = "description tối đa 500 ký tự")
        String description,

        @PositiveOrZero(message = "areaHectares không được âm")
        Double areaHectares,

        @Pattern(regexp = "ACTIVE|INACTIVE", message = "status phải là ACTIVE hoặc INACTIVE")
        String status
) {}
