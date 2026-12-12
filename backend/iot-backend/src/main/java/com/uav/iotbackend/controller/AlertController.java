package com.uav.iotbackend.controller;

import com.uav.iotbackend.dto.AlertResponse;
import com.uav.iotbackend.dto.AlertRuleRequest;
import com.uav.iotbackend.dto.AlertStatusUpdateRequest;
import com.uav.iotbackend.entity.AlertRule;
import com.uav.iotbackend.service.AlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Alert Management", description = "Cấu hình ngưỡng cảnh báo, thông báo và xử lý cảnh báo (F08, F09, F10)")
public class AlertController {

    private final AlertService alertService;

    @GetMapping("/alert-rules")
    @Operation(summary = "Xem cấu hình ngưỡng cảnh báo (F09)")
    public List<AlertRule> listRules() {
        return alertService.listRules();
    }

    @PutMapping("/alert-rules")
    @Operation(summary = "Tạo hoặc cập nhật quy tắc cảnh báo cho chỉ số (F09)")
    public AlertRule upsertRule(@Valid @RequestBody AlertRuleRequest req) {
        return alertService.upsertRule(req);
    }

    @GetMapping("/alerts")
    @Operation(summary = "Lấy danh sách cảnh báo kèm lịch sử xử lý (F08, F10)")
    public List<AlertResponse> listAlerts(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) {
        return alertService.listAlerts(status, severity);
    }

    @GetMapping("/alerts/{id}")
    @Operation(summary = "Xem chi tiết một cảnh báo và lịch sử xử lý (F08)")
    public AlertResponse getAlert(@PathVariable Long id) {
        return alertService.getAlert(id);
    }

    @PatchMapping("/alerts/{id}/status")
    @Operation(summary = "Cập nhật trạng thái xử lý / đóng cảnh báo và lưu lịch sử (F08)")
    public AlertResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody AlertStatusUpdateRequest req,
            Authentication auth) {
        String actor = auth != null ? auth.getName() : "operator";
        return alertService.updateAlertStatus(id, req, actor);
    }

    @PostMapping("/alerts/check-timeouts")
    @Operation(summary = "Kiểm tra cảm biến mất cập nhật quá thời gian quy định (F09, F10)")
    public Map<String, Object> checkTimeouts(@RequestParam(defaultValue = "30") int timeoutMinutes) {
        int created = alertService.checkOfflineSensors(timeoutMinutes);
        return Map.of("newTimeoutAlerts", created);
    }
}
