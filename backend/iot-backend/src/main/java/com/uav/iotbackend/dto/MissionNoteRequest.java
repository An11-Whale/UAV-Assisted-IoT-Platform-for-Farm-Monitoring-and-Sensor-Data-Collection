package com.uav.iotbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MissionNoteRequest(
        @NotBlank(message = "content không được để trống")
        @Size(max = 500, message = "content tối đa 500 ký tự")
        String content
) {}
