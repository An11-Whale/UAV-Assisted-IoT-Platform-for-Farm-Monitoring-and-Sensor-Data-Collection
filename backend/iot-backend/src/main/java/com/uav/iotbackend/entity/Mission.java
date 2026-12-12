package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "missions")
@Getter
@Setter
public class Mission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "farm_id")
    private Long farmId;

    @Column(name = "farm_name", length = 120)
    private String farmName;

    @Column(name = "uav_device_id")
    private Long uavDeviceId;

    @Column(name = "uav_code", length = 50)
    private String uavCode;

    @Column(length = 20)
    private String status = "PLANNED";

    private Integer progress = 0;

    @Column(name = "scheduled_at")
    private Instant scheduledAt;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;
}
