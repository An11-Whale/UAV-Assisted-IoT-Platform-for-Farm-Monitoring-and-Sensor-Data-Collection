package com.uav.iotbackend.controller;

import com.uav.iotbackend.entity.Alert;
import com.uav.iotbackend.entity.Device;
import com.uav.iotbackend.entity.Mission;
import com.uav.iotbackend.entity.Reading;
import com.uav.iotbackend.repository.AlertRepository;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.MissionRepository;
import com.uav.iotbackend.repository.ReadingRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Analytics & Reports", description = "So sánh phân khu (F07) và Báo cáo / Xuất CSV (F11)")
public class AnalyticsAndReportController {

    private final DeviceRepository deviceRepository;
    private final ReadingRepository readingRepository;
    private final AlertRepository alertRepository;
    private final MissionRepository missionRepository;

    @GetMapping("/analytics/zone-comparison")
    @Operation(summary = "So sánh chỉ số cảm biến trung bình/min/max giữa các phân khu (F07)")
    public List<Map<String, Object>> compareZones(
            @RequestParam(required = false) List<String> zones,
            @RequestParam(defaultValue = "SOIL_MOISTURE") String metric) {
        String targetMetric = metric.trim().toUpperCase();
        List<Reading> recent = readingRepository.findAll(
                PageRequest.of(0, 500, Sort.by("measuredAt").descending())).getContent();

        Map<String, List<Double>> valuesByZone = new LinkedHashMap<>();
        for (Reading r : recent) {
            if (!r.getMetricType().equalsIgnoreCase(targetMetric)) continue;
            String zone = r.getDevice().getZone() != null ? r.getDevice().getZone() : "UNASSIGNED";
            if (zones != null && !zones.isEmpty() && zones.stream().noneMatch(z -> z.equalsIgnoreCase(zone))) {
                continue;
            }
            valuesByZone.computeIfAbsent(zone, k -> new ArrayList<>()).add(r.getValue());
        }

        List<Map<String, Object>> out = new ArrayList<>();
        for (var entry : valuesByZone.entrySet()) {
            DoubleSummaryStatistics stats = entry.getValue().stream()
                    .mapToDouble(Double::doubleValue).summaryStatistics();
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("zone", entry.getKey());
            row.put("metricType", targetMetric);
            row.put("sampleCount", stats.getCount());
            row.put("avg", Math.round(stats.getAverage() * 100.0) / 100.0);
            row.put("min", stats.getMin());
            row.put("max", stats.getMax());
            out.add(row);
        }
        return out;
    }

    @GetMapping("/reports/summary")
    @Operation(summary = "Tổng hợp báo cáo hệ thống theo loại (readings | devices | alerts | missions) (F11)")
    public Map<String, Object> reportSummary(
            @RequestParam(defaultValue = "readings") String type,
            @RequestParam(required = false) String zone) {
        String t = type.trim().toLowerCase();
        List<?> rows = switch (t) {
            case "devices" -> deviceRepository.findAll(Sort.by("id").descending()).stream()
                    .filter(d -> zone == null || zone.isBlank() || zone.equalsIgnoreCase(d.getZone()))
                    .toList();
            case "alerts" -> alertRepository.findAll(Sort.by("id").descending()).stream()
                    .filter(a -> zone == null || zone.isBlank() || zone.equalsIgnoreCase(a.getZone()))
                    .toList();
            case "missions" -> missionRepository.findAll(Sort.by("id").descending());
            default -> readingRepository.findAll(
                    PageRequest.of(0, 200, Sort.by("measuredAt").descending())).getContent().stream()
                    .filter(r -> zone == null || zone.isBlank() || zone.equalsIgnoreCase(r.getDevice().getZone()))
                    .map(r -> Map.of(
                            "measurementId", r.getMeasurementId(),
                            "deviceCode", r.getDevice().getDeviceCode(),
                            "zone", r.getDevice().getZone() != null ? r.getDevice().getZone() : "",
                            "metricType", r.getMetricType(),
                            "value", r.getValue(),
                            "unit", r.getUnit() != null ? r.getUnit() : "",
                            "measuredAt", r.getMeasuredAt().toString()
                    ))
                    .toList();
        };
        return Map.of("type", t, "total", rows.size(), "rows", rows);
    }

    @GetMapping(value = "/reports/export/csv", produces = "text/csv")
    @Operation(summary = "Xuất báo cáo dạng file CSV (F11)")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(defaultValue = "readings") String type,
            @RequestParam(required = false) String zone) {
        String t = type.trim().toLowerCase();
        StringBuilder sb = new StringBuilder("\uFEFF"); // UTF-8 BOM cho Excel

        switch (t) {
            case "devices" -> {
                sb.append("ID,DeviceCode,Name,Type,Zone,Latitude,Longitude,BatteryPct,Status\n");
                for (Device d : deviceRepository.findAll(Sort.by("id").descending())) {
                    if (zone != null && !zone.isBlank() && !zone.equalsIgnoreCase(d.getZone())) continue;
                    sb.append(csv(d.getId())).append(',')
                            .append(csv(d.getDeviceCode())).append(',')
                            .append(csv(d.getName())).append(',')
                            .append(csv(d.getType())).append(',')
                            .append(csv(d.getZone())).append(',')
                            .append(csv(d.getLatitude())).append(',')
                            .append(csv(d.getLongitude())).append(',')
                            .append(csv(d.getBatteryPct())).append(',')
                            .append(csv(d.getStatus())).append('\n');
                }
            }
            case "alerts" -> {
                sb.append("ID,DeviceCode,Zone,RuleType,MetricType,Severity,Status,Message,CreatedAt\n");
                for (Alert a : alertRepository.findAll(Sort.by("id").descending())) {
                    if (zone != null && !zone.isBlank() && !zone.equalsIgnoreCase(a.getZone())) continue;
                    sb.append(csv(a.getId())).append(',')
                            .append(csv(a.getDeviceCode())).append(',')
                            .append(csv(a.getZone())).append(',')
                            .append(csv(a.getRuleType())).append(',')
                            .append(csv(a.getMetricType())).append(',')
                            .append(csv(a.getSeverity())).append(',')
                            .append(csv(a.getStatus())).append(',')
                            .append(csv(a.getMessage())).append(',')
                            .append(csv(a.getCreatedAt())).append('\n');
                }
            }
            case "missions" -> {
                sb.append("ID,Name,FarmName,UAVCode,Status,Progress,ScheduledAt\n");
                for (Mission m : missionRepository.findAll(Sort.by("id").descending())) {
                    sb.append(csv(m.getId())).append(',')
                            .append(csv(m.getName())).append(',')
                            .append(csv(m.getFarmName())).append(',')
                            .append(csv(m.getUavCode())).append(',')
                            .append(csv(m.getStatus())).append(',')
                            .append(csv(m.getProgress())).append(',')
                            .append(csv(m.getScheduledAt())).append('\n');
                }
            }
            default -> {
                sb.append("MeasurementID,DeviceCode,Zone,MetricType,Value,Unit,MeasuredAt\n");
                List<Reading> list = readingRepository.findAll(
                        PageRequest.of(0, 500, Sort.by("measuredAt").descending())).getContent();
                for (Reading r : list) {
                    if (zone != null && !zone.isBlank() && !zone.equalsIgnoreCase(r.getDevice().getZone())) continue;
                    sb.append(csv(r.getMeasurementId())).append(',')
                            .append(csv(r.getDevice().getDeviceCode())).append(',')
                            .append(csv(r.getDevice().getZone())).append(',')
                            .append(csv(r.getMetricType())).append(',')
                            .append(csv(r.getValue())).append(',')
                            .append(csv(r.getUnit())).append(',')
                            .append(csv(r.getMeasuredAt())).append('\n');
                }
            }
        }

        byte[] bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"uav-report-" + t + ".csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }

    private String csv(Object val) {
        if (val == null) return "";
        String s = String.valueOf(val).replace("\"", "\"\"");
        return "\"" + s + "\"";
    }
}
