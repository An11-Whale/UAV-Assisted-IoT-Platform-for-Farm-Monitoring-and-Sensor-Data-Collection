package com.uav.iotbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "mission_notes")
@Getter
@Setter
public class MissionNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "mission_id", nullable = false)
    private Long missionId;

    @Column(nullable = false, length = 80)
    private String author;

    @Column(nullable = false, length = 500)
    private String content;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;
}
