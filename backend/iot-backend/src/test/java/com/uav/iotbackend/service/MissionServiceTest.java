package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.MissionCreateRequest;
import com.uav.iotbackend.entity.Mission;
import com.uav.iotbackend.entity.MissionWaypoint;
import com.uav.iotbackend.repository.*;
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
class MissionServiceTest {

    @Mock MissionRepository missionRepo;
    @Mock MissionWaypointRepository wpRepo;
    @Mock MissionNoteRepository noteRepo;
    @Mock MissionResultRepository resultRepo;
    @Mock FarmRepository farmRepo;
    @Mock DeviceRepository deviceRepo;

    MissionService missionService;

    @BeforeEach
    void setUp() {
        missionService = new MissionService(missionRepo, wpRepo, noteRepo, resultRepo, farmRepo, deviceRepo);
    }

    @Test
    void createMission_persistsWaypointsAndNote() {
        when(deviceRepo.findByDeviceCode("UAV-01")).thenReturn(Optional.empty());
        when(missionRepo.save(any(Mission.class))).thenAnswer(inv -> {
            Mission m = inv.getArgument(0);
            m.setId(1L);
            return m;
        });
        when(wpRepo.findByMissionIdOrderByWaypointOrderAsc(1L)).thenReturn(List.of());
        when(noteRepo.findByMissionIdOrderByIdAsc(1L)).thenReturn(List.of());
        when(resultRepo.findByMissionIdOrderByIdAsc(1L)).thenReturn(List.of());

        var req = new MissionCreateRequest(
                "Sweep Zone A", null, "Farm 1", "UAV-01", null,
                List.of(new MissionCreateRequest.WaypointInput("SN-01", "Node 01", 11.9, 108.4, 25.0))
        );
        var res = missionService.createMission(req, "operator");
        assertEquals("PLANNED", res.status());
        verify(wpRepo, times(1)).save(any(MissionWaypoint.class));
        verify(noteRepo, times(1)).save(any());
    }
}
