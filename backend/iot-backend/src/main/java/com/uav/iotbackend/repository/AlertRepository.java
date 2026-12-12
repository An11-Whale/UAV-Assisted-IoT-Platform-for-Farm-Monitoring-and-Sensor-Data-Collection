package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByDeviceCodeAndRuleTypeAndStatusIn(String deviceCode, String ruleType, List<String> statuses);
}
