package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.AlertRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AlertRuleRepository extends JpaRepository<AlertRule, Long> {
    Optional<AlertRule> findByMetricTypeIgnoreCase(String metricType);
}
