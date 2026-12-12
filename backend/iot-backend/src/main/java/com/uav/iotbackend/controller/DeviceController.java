package com.uav.iotbackend.controller;

import com.uav.iotbackend.dto.DeviceRequest;
import com.uav.iotbackend.dto.DeviceResponse;
import com.uav.iotbackend.service.DeviceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/devices")
@RequiredArgsConstructor
@Tag(name = "Device Management", description = "Quản lý cảm biến, UAV và Gateway (F12, F13)")
public class DeviceController {

    private final DeviceService deviceService;

    @PostMapping
    @Operation(summary = "Đăng ký thiết bị mới: SENSOR / UAV / GATEWAY (F12, F13)")
    public ResponseEntity<DeviceResponse> registerDevice(@Valid @RequestBody DeviceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deviceService.registerDevice(request));
    }

    @GetMapping
    @Operation(summary = "Lấy danh sách thiết bị (lọc theo type, zone, status) (F12, F13)")
    public List<DeviceResponse> listDevices(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) String status) {
        return deviceService.listDevices(type, zone, status);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Xem chi tiết thiết bị theo ID (F12, F13)")
    public DeviceResponse getDeviceById(@PathVariable Long id) {
        return deviceService.getDeviceById(id);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin hoặc gán phân khu cho thiết bị (F12, F13)")
    public DeviceResponse updateDevice(@PathVariable Long id, @Valid @RequestBody DeviceRequest request) {
        return deviceService.updateDevice(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Vô hiệu hóa thiết bị (soft delete) (F12, F13)")
    public ResponseEntity<Map<String, String>> deactivateDevice(@PathVariable Long id) {
        deviceService.deactivateDevice(id);
        return ResponseEntity.ok(Map.of("message", "Đã vô hiệu hóa thiết bị"));
    }
}
