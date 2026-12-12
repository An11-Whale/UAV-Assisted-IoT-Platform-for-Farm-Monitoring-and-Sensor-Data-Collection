package com.uav.iotbackend.controller;

import com.uav.iotbackend.entity.Device;
import com.uav.iotbackend.entity.Reading;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.ReadingRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/api/v1/sensors")
@RequiredArgsConstructor
@Tag(name = "Sensor Dashboard API", description = "API cung cấp dữ liệu cảm biến mới nhất và lịch sử cho Web Dashboard (F04, F06)")
public class SensorDashboardController {

    private static final DateTimeFormatter HOUR_FMT =
            DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final DeviceRepository deviceRepository;
    private final ReadingRepository readingRepository;

    @GetMapping("/latest")
    @Operation(summary = "Lấy danh sách cảm biến kèm giá trị đo mới nhất cho Dashboard")
    public List<Map<String, Object>> getLatestSensors() {
        List<Device> sensors = deviceRepository.findByTypeIgnoreCaseOrderByIdDesc("SENSOR");
        List<Map<String, Object>> result = new ArrayList<>();

        for (Device d : sensors) {
            List<Reading> recent = readingRepository.findByDeviceDeviceCodeOrderByMeasuredAtDesc(
                    d.getDeviceCode(), PageRequest.of(0, 50));

            Map<String, Reading> latestByMetric = new HashMap<>();
            for (Reading r : recent) {
                latestByMetric.putIfAbsent(r.getMetricType().toUpperCase(), r);
            }

            Map<String, Object> metrics = new LinkedHashMap<>();
            putMetric(metrics, "soilMoisture", latestByMetric.get("SOIL_MOISTURE"), 30, 70);
            putMetric(metrics, "airTemperature", latestByMetric.get("TEMPERATURE"), 18, 32);
            putMetric(metrics, "airHumidity", latestByMetric.get("HUMIDITY"), 50, 85);
            putMetric(metrics, "lightIntensity", latestByMetric.get("LIGHT"), 10000, 45000);
            putMetric(metrics, "ph", latestByMetric.get("PH"), 5.5, 7.0);
            putMetric(metrics, "waterLevel", latestByMetric.get("WATER_LEVEL"), 8, 25);

            String computedStatus = computeStatus(d, recent, metrics);
            Instant lastMeasured = recent.isEmpty() ? null : recent.get(0).getMeasuredAt();
            Instant lastSync = recent.isEmpty() ? null : recent.get(0).getReceivedAt();

            Map<String, Object> node = new LinkedHashMap<>();
            node.put("id", d.getDeviceCode());
            node.put("name", d.getName() != null ? d.getName() : d.getDeviceCode());
            node.put("farmId", "farm-01");
            node.put("zoneId", d.getZone() != null ? d.getZone() : "UNASSIGNED");
            node.put("zoneName", d.getZone() != null ? d.getZone() : "Chưa phân khu");
            node.put("latitude", d.getLatitude());
            node.put("longitude", d.getLongitude());
            node.put("batteryPct", d.getBatteryPct() != null ? d.getBatteryPct() : 100.0);
            node.put("lastMeasurementAt", lastMeasured != null ? lastMeasured.toString() : null);
            node.put("lastSyncAt", lastSync != null ? lastSync.toString() : null);
            node.put("status", computedStatus);
            node.put("metrics", metrics);
            result.add(node);
        }
        return result;
    }

    @GetMapping("/{deviceCode}/history")
    @Operation(summary = "Lấy lịch sử chỉ số của một cảm biến theo khoảng thời gian (24h | 7d)")
    public List<Map<String, Object>> getHistory(
            @PathVariable String deviceCode,
            @RequestParam(defaultValue = "soilMoisture") String metric,
            @RequestParam(defaultValue = "24h") String range) {
        String dbMetric = mapDashboardMetricToDb(metric);
        Instant cutoff = "7d".equalsIgnoreCase(range)
                ? Instant.now().minus(7, ChronoUnit.DAYS)
                : Instant.now().minus(24, ChronoUnit.HOURS);

        List<Reading> readings = readingRepository.findByDeviceDeviceCodeOrderByMeasuredAtDesc(
                deviceCode, PageRequest.of(0, 200));

        List<Reading> filtered = new ArrayList<>(readings.stream()
                .filter(r -> r.getMetricType().equalsIgnoreCase(dbMetric))
                .filter(r -> !r.getMeasuredAt().isBefore(cutoff))
                .toList());
        Collections.reverse(filtered);

        List<Map<String, Object>> points = new ArrayList<>();
        for (Reading r : filtered) {
            points.add(Map.of(
                    "timestamp", HOUR_FMT.format(r.getMeasuredAt()),
                    "value", r.getValue()
            ));
        }
        return points;
    }

    private void putMetric(Map<String, Object> metrics, String key, Reading r, double min, double max) {
        if (r == null) return;
        boolean abnormal = r.getValue() < min || r.getValue() > max;
        metrics.put(key, Map.of(
                "value", r.getValue(),
                "unit", r.getUnit() != null ? r.getUnit() : "",
                "status", abnormal ? "ABNORMAL" : "NORMAL"
        ));
    }

    private String computeStatus(Device d, List<Reading> recent, Map<String, Object> metrics) {
        if (!"ACTIVE".equalsIgnoreCase(d.getStatus())) return "OFFLINE";
        if (recent.isEmpty()) return "NO_DATA";
        boolean hasAbnormal = metrics.values().stream()
                .filter(v -> v instanceof Map)
                .map(v -> (Map<?, ?>) v)
                .anyMatch(m -> "ABNORMAL".equals(m.get("status")));
        return hasAbnormal ? "WARNING" : "NORMAL";
    }

    private String mapDashboardMetricToDb(String metric) {
        return switch (metric) {
            case "soilMoisture" -> "SOIL_MOISTURE";
            case "airTemperature" -> "TEMPERATURE";
            case "airHumidity" -> "HUMIDITY";
            case "lightIntensity" -> "LIGHT";
            case "ph" -> "PH";
            case "waterLevel" -> "WATER_LEVEL";
            default -> metric.toUpperCase();
        };
    }
}
