package com.uav.iotbackend.controller;

import com.uav.iotbackend.dto.MissionCreateRequest;
import com.uav.iotbackend.dto.MissionNoteRequest;
import com.uav.iotbackend.dto.MissionResponse;
import com.uav.iotbackend.dto.MissionStatusRequest;
import com.uav.iotbackend.service.MissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/missions")
@RequiredArgsConstructor
@Tag(name = "Mission Management", description = "Quản lý nhiệm vụ thu thập dữ liệu UAV (F14, F15, F16, F17)")
public class MissionController {

    private final MissionService missionService;

    @PostMapping
    @Operation(summary = "Tạo nhiệm vụ bay mới (F14)")
    public ResponseEntity<MissionResponse> createMission(
            @Valid @RequestBody MissionCreateRequest req,
            Authentication auth) {
        String actor = auth != null ? auth.getName() : "operator";
        return ResponseEntity.status(HttpStatus.CREATED).body(missionService.createMission(req, actor));
    }

    @GetMapping
    @Operation(summary = "Danh sách nhiệm vụ và tiến độ (F15)")
    public List<MissionResponse> listMissions() {
        return missionService.listMissions();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết nhiệm vụ, waypoint, ghi chú và kết quả thu thập (F15, F17)")
    public MissionResponse getMission(@PathVariable Long id) {
        return missionService.getMission(id);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Cập nhật trạng thái nhiệm vụ thủ công kèm ghi chú (F16)")
    public MissionResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody MissionStatusRequest req,
            Authentication auth) {
        String actor = auth != null ? auth.getName() : "operator";
        return missionService.updateStatus(id, req, actor);
    }

    @PostMapping("/{id}/notes")
    @Operation(summary = "Thêm ghi chú vận hành cho nhiệm vụ (F16)")
    public MissionResponse addNote(
            @PathVariable Long id,
            @Valid @RequestBody MissionNoteRequest req,
            Authentication auth) {
        String actor = auth != null ? auth.getName() : "operator";
        return missionService.addNote(id, req, actor);
    }

    @PostMapping("/{id}/advance")
    @Operation(summary = "Ghi nhận UAV hoàn tất waypoint tiếp theo và kết quả thu thập (F15, F17)")
    public MissionResponse advanceWaypoint(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean fail,
            @RequestParam(required = false) String reason,
            Authentication auth) {
        String actor = auth != null ? auth.getName() : "operator";
        return missionService.advanceNextWaypoint(id, fail, reason, actor);
    }
}
