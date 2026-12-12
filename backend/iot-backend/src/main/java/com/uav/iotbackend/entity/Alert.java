package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "alerts")
@Getter
@Setter
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "device_id")
    private Long deviceId;

    @Column(name = "device_code", nullable = false, length = 50)
    private String deviceCode;

    @Column(length = 50)
    private String zone;

    @Column(name = "rule_type", nullable = false, length = 30)
    private String ruleType;

    @Column(name = "metric_type", length = 30)
    private String metricType;

    @Column(nullable = false, length = 20)
    private String severity;

    @Column(length = 20)
    private String status = "OPEN";

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "triggered_value")
    private Double triggeredValue;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "closed_at")
    private Instant closedAt;
}
