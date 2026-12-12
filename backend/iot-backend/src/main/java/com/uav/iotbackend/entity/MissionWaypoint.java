package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "mission_waypoints")
@Getter
@Setter
public class MissionWaypoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "mission_id", nullable = false)
    private Long missionId;

    @Column(name = "waypoint_order", nullable = false)
    private Integer waypointOrder;

    @Column(name = "sensor_code", nullable = false, length = 50)
    private String sensorCode;

    @Column(name = "sensor_name", length = 100)
    private String sensorName;

    private Double latitude;
    private Double longitude;
    private Double altitude = 25.0;

    @Column(length = 20)
    private String status = "PENDING";
}
