package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.FarmRequest;
import com.uav.iotbackend.dto.ZoneRequest;
import com.uav.iotbackend.entity.Farm;
import com.uav.iotbackend.entity.Zone;
import com.uav.iotbackend.exception.ConflictException;
import com.uav.iotbackend.repository.FarmRepository;
import com.uav.iotbackend.repository.ZoneRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FarmServiceTest {

    @Mock FarmRepository farmRepository;
    @Mock ZoneRepository zoneRepository;

    FarmService farmService;

    @BeforeEach
    void setUp() {
        farmService = new FarmService(farmRepository, zoneRepository);
    }

    @Test
    void createFarm_success() {
        when(farmRepository.existsByCode("FARM-01")).thenReturn(false);
        when(farmRepository.save(any(Farm.class))).thenAnswer(inv -> {
            Farm f = inv.getArgument(0);
            f.setId(1L);
            return f;
        });

        var res = farmService.createFarm(new FarmRequest("FARM-01", "Da Lat Farm", "Da Lat", "Desc", 12.5, "ACTIVE"));
        assertEquals("FARM-01", res.code());
        assertEquals("ACTIVE", res.status());
    }

    @Test
    void createFarm_duplicateCode_throwsConflict() {
        when(farmRepository.existsByCode("FARM-01")).thenReturn(true);
        assertThrows(ConflictException.class, () ->
                farmService.createFarm(new FarmRequest("FARM-01", "Da Lat Farm", null, null, null, null)));
    }

    @Test
    void createZone_success() {
        Farm f = new Farm();
        f.setId(1L);
        f.setName("Da Lat Farm");
        when(zoneRepository.existsByCode("ZONE-A")).thenReturn(false);
        when(farmRepository.findById(1L)).thenReturn(Optional.of(f));
        when(zoneRepository.save(any(Zone.class))).thenAnswer(inv -> {
            Zone z = inv.getArgument(0);
            z.setId(10L);
            return z;
        });

        var res = farmService.createZone(new ZoneRequest(1L, "ZONE-A", "Strawberry A", "Strawberry", null, null));
        assertEquals("ZONE-A", res.code());
        assertEquals(1L, res.farmId());
    }
}
