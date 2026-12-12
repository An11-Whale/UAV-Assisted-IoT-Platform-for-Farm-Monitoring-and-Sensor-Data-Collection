package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.AlertResponse;
import com.uav.iotbackend.dto.AlertRuleRequest;
import com.uav.iotbackend.dto.AlertStatusUpdateRequest;
import com.uav.iotbackend.entity.Alert;
import com.uav.iotbackend.entity.AlertHistory;
import com.uav.iotbackend.entity.AlertRule;
import com.uav.iotbackend.entity.Device;
import com.uav.iotbackend.entity.Reading;
import com.uav.iotbackend.exception.NotFoundException;
import com.uav.iotbackend.repository.AlertHistoryRepository;
import com.uav.iotbackend.repository.AlertRepository;
import com.uav.iotbackend.repository.AlertRuleRepository;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.ReadingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AlertService {

    private static final Map<String, double[]> DEFAULT_THRESHOLDS = Map.of(
            "SOIL_MOISTURE", new double[]{30.0, 70.0},
            "TEMPERATURE",   new double[]{18.0, 32.0},
            "HUMIDITY",      new double[]{50.0, 85.0},
            "LIGHT",         new double[]{10000.0, 45000.0},
            "PH",            new double[]{5.5, 7.0},
            "WATER_LEVEL",   new double[]{8.0, 25.0}
    );

    private final AlertRuleRepository alertRuleRepository;
    private final AlertRepository alertRepository;
    private final AlertHistoryRepository alertHistoryRepository;
    private final DeviceRepository deviceRepository;
    private final ReadingRepository readingRepository;
    private final EmailNotificationService emailNotificationService;

    public List<AlertRule> listRules() {
        return alertRuleRepository.findAll(Sort.by("metricType").ascending());
    }

    @Transactional
    public AlertRule upsertRule(AlertRuleRequest req) {
        String metric = req.metricType().trim().toUpperCase();
        AlertRule rule = alertRuleRepository.findByMetricTypeIgnoreCase(metric)
                .orElseGet(AlertRule::new);
        double[] defaults = DEFAULT_THRESHOLDS.getOrDefault(metric, new double[]{0.0, 100.0});
        rule.setMetricType(metric);
        rule.setMinValue(req.minValue() != null ? req.minValue() : defaults[0]);
        rule.setMaxValue(req.maxValue() != null ? req.maxValue() : defaults[1]);
        rule.setOfflineTimeoutMinutes(req.offlineTimeoutMinutes() != null ? req.offlineTimeoutMinutes() : 30);
        rule.setLowBatteryPct(req.lowBatteryPct() != null ? req.lowBatteryPct() : 20.0);
        rule.setEmailEnabled(req.emailEnabled() != null ? req.emailEnabled() : false);
        rule.setRecipientEmail(req.recipientEmail() != null ? req.recipientEmail().trim() : null);
        rule.setEnabled(req.enabled() != null ? req.enabled() : true);
        rule.setUpdatedAt(Instant.now());
        return alertRuleRepository.save(rule);
    }

    @Transactional
    public void evaluateReading(Device device, Reading reading) {
        String metric = reading.getMetricType().toUpperCase();
        AlertRule rule = alertRuleRepository.findByMetricTypeIgnoreCase(metric).orElse(null);
        if (rule != null && Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }

        double[] defaults = DEFAULT_THRESHOLDS.get(metric);
        Double minVal = rule != null && rule.getMinValue() != null ? rule.getMinValue() : (defaults != null ? defaults[0] : null);
        Double maxVal = rule != null && rule.getMaxValue() != null ? rule.getMaxValue() : (defaults != null ? defaults[1] : null);

        double value = reading.getValue();
        boolean belowMin = minVal != null && value < minVal;
        boolean aboveMax = maxVal != null && value > maxVal;

        if (belowMin || aboveMax) {
            String msg = String.format("%s vượt ngưỡng cho phép tại %s: %.2f %s (ngưỡng %.2f - %.2f)",
                    metric, device.getDeviceCode(), value,
                    reading.getUnit() != null ? reading.getUnit() : "",
                    minVal != null ? minVal : 0.0,
                    maxVal != null ? maxVal : 0.0);
            createAlertIfNotOpen(device, "THRESHOLD", metric, "WARNING", msg, value, rule);
        }

        double lowBatThreshold = rule != null && rule.getLowBatteryPct() != null ? rule.getLowBatteryPct() : 20.0;
        if (device.getBatteryPct() != null && device.getBatteryPct() < lowBatThreshold) {
            String msg = String.format("Pin yếu tại %s: %.1f%% (ngưỡng < %.1f%%)",
                    device.getDeviceCode(), device.getBatteryPct(), lowBatThreshold);
            createAlertIfNotOpen(device, "LOW_BATTERY", null, "CRITICAL", msg, device.getBatteryPct(), rule);
        }
    }

    @Transactional
    public int checkOfflineSensors(int defaultTimeoutMinutes) {
        int created = 0;
        Instant cutoff = Instant.now().minus(Math.max(defaultTimeoutMinutes, 1), ChronoUnit.MINUTES);
        for (Device d : deviceRepository.findByTypeIgnoreCaseOrderByIdDesc("SENSOR")) {
            if (!"ACTIVE".equalsIgnoreCase(d.getStatus())) continue;
            List<Reading> latest = readingRepository.findByDeviceDeviceCodeOrderByMeasuredAtDesc(
                    d.getDeviceCode(), PageRequest.of(0, 1));
            boolean timedOut = latest.isEmpty() || latest.get(0).getMeasuredAt().isBefore(cutoff);
            if (timedOut) {
                boolean wasCreated = createAlertIfNotOpen(
                        d, "TIMEOUT", null, "CRITICAL",
                        "Cảm biến " + d.getDeviceCode() + " mất cập nhật quá " + defaultTimeoutMinutes + " phút",
                        null, null);
                if (wasCreated) created++;
            }
        }
        return created;
    }

    public List<AlertResponse> listAlerts(String status, String severity) {
        return alertRepository.findAll(Sort.by("id").descending()).stream()
                .filter(a -> status == null || status.isBlank() || status.equalsIgnoreCase(a.getStatus()))
                .filter(a -> severity == null || severity.isBlank() || severity.equalsIgnoreCase(a.getSeverity()))
                .map(a -> AlertResponse.from(a, alertHistoryRepository.findByAlertIdOrderByIdAsc(a.getId())))
                .toList();
    }

    public AlertResponse getAlert(Long id) {
        Alert a = alertRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy cảnh báo ID: " + id));
        return AlertResponse.from(a, alertHistoryRepository.findByAlertIdOrderByIdAsc(id));
    }

    @Transactional
    public AlertResponse updateAlertStatus(Long id, AlertStatusUpdateRequest req, String actor) {
        Alert a = alertRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy cảnh báo ID: " + id));
        String newStatus = req.status().trim().toUpperCase();
        a.setStatus(newStatus);
        a.setUpdatedAt(Instant.now());
        if ("CLOSED".equals(newStatus) || "RESOLVED".equals(newStatus)) {
            a.setClosedAt(Instant.now());
        }
        Alert saved = alertRepository.save(a);

        AlertHistory history = new AlertHistory();
        history.setAlertId(saved.getId());
        history.setAction(newStatus);
        history.setActor(actor != null ? actor : "system");
        history.setNote(req.note() != null ? req.note().trim() : null);
        alertHistoryRepository.save(history);

        return AlertResponse.from(saved, alertHistoryRepository.findByAlertIdOrderByIdAsc(saved.getId()));
    }

    private boolean createAlertIfNotOpen(Device device, String ruleType, String metricType,
                                         String severity, String message, Double triggeredValue,
                                         AlertRule rule) {
        var openAlerts = alertRepository.findByDeviceCodeAndRuleTypeAndStatusIn(
                device.getDeviceCode(), ruleType, List.of("OPEN", "ACKNOWLEDGED"));
        boolean alreadyExists = openAlerts.stream()
                .anyMatch(a -> metricType == null ? a.getMetricType() == null : metricType.equalsIgnoreCase(a.getMetricType()));
        if (alreadyExists) {
            return false;
        }

        Alert alert = new Alert();
        alert.setDeviceId(device.getId());
        alert.setDeviceCode(device.getDeviceCode());
        alert.setZone(device.getZone());
        alert.setRuleType(ruleType);
        alert.setMetricType(metricType);
        alert.setSeverity(severity);
        alert.setStatus("OPEN");
        alert.setMessage(message);
        alert.setTriggeredValue(triggeredValue);
        alert.setUpdatedAt(Instant.now());
        Alert saved = alertRepository.save(alert);

        AlertHistory h = new AlertHistory();
        h.setAlertId(saved.getId());
        h.setAction("CREATED");
        h.setActor("system");
        h.setNote(message);
        alertHistoryRepository.save(h);

        if (rule != null && Boolean.TRUE.equals(rule.getEmailEnabled())
                && rule.getRecipientEmail() != null && !rule.getRecipientEmail().isBlank()) {
            emailNotificationService.sendAlertEmail(
                    rule.getRecipientEmail(),
                    "[UAV-IoT Alert][" + severity + "] " + device.getDeviceCode(),
                    message
            );
        }
        return true;
    }
}
