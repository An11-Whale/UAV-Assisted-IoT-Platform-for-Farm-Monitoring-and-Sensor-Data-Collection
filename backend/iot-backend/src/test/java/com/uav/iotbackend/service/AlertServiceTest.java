package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.AlertStatusUpdateRequest;
import com.uav.iotbackend.entity.Alert;
import com.uav.iotbackend.entity.AlertHistory;
import com.uav.iotbackend.entity.Device;
import com.uav.iotbackend.entity.Reading;
import com.uav.iotbackend.repository.AlertHistoryRepository;
import com.uav.iotbackend.repository.AlertRepository;
import com.uav.iotbackend.repository.AlertRuleRepository;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.ReadingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AlertServiceTest {

    @Mock AlertRuleRepository ruleRepo;
    @Mock AlertRepository alertRepo;
    @Mock AlertHistoryRepository historyRepo;
    @Mock DeviceRepository deviceRepo;
    @Mock ReadingRepository readingRepo;
    @Mock EmailNotificationService emailService;

    AlertService alertService;

    @BeforeEach
    void setUp() {
        alertService = new AlertService(ruleRepo, alertRepo, historyRepo, deviceRepo, readingRepo, emailService);
    }

    @Test
    void evaluateReading_aboveThreshold_createsAlert() {
        Device d = new Device();
        d.setId(1L);
        d.setDeviceCode("SN-01");
        d.setZone("ZONE-A");
        d.setBatteryPct(90.0);

        Reading r = new Reading();
        r.setMetricType("TEMPERATURE");
        r.setValue(42.0);
        r.setUnit("C");

        when(ruleRepo.findByMetricTypeIgnoreCase("TEMPERATURE")).thenReturn(Optional.empty());
        when(alertRepo.findByDeviceCodeAndRuleTypeAndStatusIn("SN-01", "THRESHOLD", List.of("OPEN", "ACKNOWLEDGED")))
                .thenReturn(List.of());
        when(alertRepo.save(any(Alert.class))).thenAnswer(inv -> {
            Alert a = inv.getArgument(0);
            a.setId(100L);
            return a;
        });

        alertService.evaluateReading(d, r);
        verify(alertRepo, times(1)).save(any(Alert.class));
        verify(historyRepo, times(1)).save(any(AlertHistory.class));
    }

    @Test
    void updateAlertStatus_toClosed_setsClosedAtAndHistory() {
        Alert a = new Alert();
        a.setId(5L);
        a.setDeviceCode("SN-01");
        a.setStatus("OPEN");
        when(alertRepo.findById(5L)).thenReturn(Optional.of(a));
        when(alertRepo.save(any(Alert.class))).thenAnswer(inv -> inv.getArgument(0));
        when(historyRepo.findByAlertIdOrderByIdAsc(5L)).thenReturn(List.of());

        var res = alertService.updateAlertStatus(5L, new AlertStatusUpdateRequest("CLOSED", "Đã xử lý xong"), "admin");
        assertEquals("CLOSED", res.status());
        assertNotNull(res.closedAt());
        verify(historyRepo).save(any(AlertHistory.class));
    }
}
