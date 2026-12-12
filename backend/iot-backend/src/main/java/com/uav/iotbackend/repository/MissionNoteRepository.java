package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.MissionNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MissionNoteRepository extends JpaRepository<MissionNote, Long> {
    List<MissionNote> findByMissionIdOrderByIdAsc(Long missionId);
}
