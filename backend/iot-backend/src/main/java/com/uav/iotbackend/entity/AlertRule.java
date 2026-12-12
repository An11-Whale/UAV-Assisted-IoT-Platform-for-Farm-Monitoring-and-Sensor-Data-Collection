package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "alert_rules")
@Getter
@Setter
public class AlertRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "metric_type", nullable = false, unique = true, length = 30)
    private String metricType;

    @Column(name = "min_value")
    private Double minValue;

    @Column(name = "max_value")
    private Double maxValue;

    @Column(name = "offline_timeout_minutes")
    private Integer offlineTimeoutMinutes = 30;

    @Column(name = "low_battery_pct")
    private Double lowBatteryPct = 20.0;

    @Column(name = "email_enabled")
    private Boolean emailEnabled = false;

    @Column(name = "recipient_email", length = 150)
    private String recipientEmail;

    private Boolean enabled = true;

    @Column(name = "updated_at")
    private Instant updatedAt;
}
