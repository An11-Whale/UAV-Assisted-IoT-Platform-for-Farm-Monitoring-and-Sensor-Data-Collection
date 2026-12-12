package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "mission_results")
@Getter
@Setter
public class MissionResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "mission_id", nullable = false)
    private Long missionId;

    @Column(name = "sensor_code", nullable = false, length = 50)
    private String sensorCode;

    @Column(name = "sensor_name", length = 100)
    private String sensorName;

    @Column(length = 20)
    private String status = "SUCCESS";

    @Column(name = "failure_reason", length = 300)
    private String failureReason;

    @Column(name = "soil_moisture")
    private Double soilMoisture;

    @Column(name = "air_temperature")
    private Double airTemperature;

    @Column(name = "air_humidity")
    private Double airHumidity;

    private Double ph;

    @Column(name = "signal_quality", length = 20)
    private String signalQuality = "EXCELLENT";

    @Column(name = "collected_at")
    private Instant collectedAt;
}
