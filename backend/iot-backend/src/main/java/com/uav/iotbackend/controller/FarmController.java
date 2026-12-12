package com.uav.iotbackend.controller;

import com.uav.iotbackend.dto.FarmRequest;
import com.uav.iotbackend.dto.FarmResponse;
import com.uav.iotbackend.dto.ZoneRequest;
import com.uav.iotbackend.dto.ZoneResponse;
import com.uav.iotbackend.service.FarmService;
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
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Farm & Zone Management", description = "Quản lý trang trại và phân khu (F03)")
public class FarmController {

    private final FarmService farmService;

    @PostMapping("/farms")
    @Operation(summary = "Tạo trang trại mới (F03)")
    public ResponseEntity<FarmResponse> createFarm(@Valid @RequestBody FarmRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(farmService.createFarm(req));
    }

    @GetMapping("/farms")
    @Operation(summary = "Lấy danh sách trang trại và các phân khu (F03)")
    public List<FarmResponse> listFarms() {
        return farmService.listFarms();
    }

    @GetMapping("/farms/{id}")
    @Operation(summary = "Xem chi tiết trang trại (F03)")
    public FarmResponse getFarm(@PathVariable Long id) {
        return farmService.getFarm(id);
    }

    @PutMapping("/farms/{id}")
    @Operation(summary = "Cập nhật thông tin trang trại (F03)")
    public FarmResponse updateFarm(@PathVariable Long id, @Valid @RequestBody FarmRequest req) {
        return farmService.updateFarm(id, req);
    }

    @DeleteMapping("/farms/{id}")
    @Operation(summary = "Vô hiệu hóa trang trại (F03)")
    public ResponseEntity<Map<String, String>> deactivateFarm(@PathVariable Long id) {
        farmService.deactivateFarm(id);
        return ResponseEntity.ok(Map.of("message", "Đã vô hiệu hóa trang trại"));
    }

    @PostMapping("/zones")
    @Operation(summary = "Tạo phân khu mới thuộc trang trại (F03)")
    public ResponseEntity<ZoneResponse> createZone(@Valid @RequestBody ZoneRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(farmService.createZone(req));
    }

    @GetMapping("/zones")
    @Operation(summary = "Lấy danh sách phân khu (lọc theo farmId nếu có) (F03)")
    public List<ZoneResponse> listZones(@RequestParam(required = false) Long farmId) {
        return farmService.listZones(farmId);
    }

    @PutMapping("/zones/{id}")
    @Operation(summary = "Cập nhật thông tin phân khu (F03)")
    public ZoneResponse updateZone(@PathVariable Long id, @Valid @RequestBody ZoneRequest req) {
        return farmService.updateZone(id, req);
    }

    @DeleteMapping("/zones/{id}")
    @Operation(summary = "Vô hiệu hóa phân khu (F03)")
    public ResponseEntity<Map<String, String>> deactivateZone(@PathVariable Long id) {
        farmService.deactivateZone(id);
        return ResponseEntity.ok(Map.of("message", "Đã vô hiệu hóa phân khu"));
    }
}
