package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.FarmRequest;
import com.uav.iotbackend.dto.FarmResponse;
import com.uav.iotbackend.dto.ZoneRequest;
import com.uav.iotbackend.dto.ZoneResponse;
import com.uav.iotbackend.entity.Farm;
import com.uav.iotbackend.entity.Zone;
import com.uav.iotbackend.exception.ConflictException;
import com.uav.iotbackend.exception.NotFoundException;
import com.uav.iotbackend.repository.FarmRepository;
import com.uav.iotbackend.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FarmService {

    private final FarmRepository farmRepository;
    private final ZoneRepository zoneRepository;

    @Transactional
    public FarmResponse createFarm(FarmRequest req) {
        String code = req.code().trim();
        if (farmRepository.existsByCode(code)) {
            throw new ConflictException("Mã trang trại '" + code + "' đã tồn tại!");
        }
        Farm farm = new Farm();
        applyFarmFields(farm, req, code);
        Farm saved = farmRepository.save(farm);
        return FarmResponse.from(saved, List.of());
    }

    public List<FarmResponse> listFarms() {
        return farmRepository.findAll(Sort.by("id").descending()).stream()
                .map(f -> FarmResponse.from(f, listZonesByFarm(f.getId())))
                .toList();
    }

    public FarmResponse getFarm(Long id) {
        Farm farm = farmRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy trang trại ID: " + id));
        return FarmResponse.from(farm, listZonesByFarm(id));
    }

    @Transactional
    public FarmResponse updateFarm(Long id, FarmRequest req) {
        Farm farm = farmRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy trang trại ID: " + id));
        String code = req.code().trim();
        if (!farm.getCode().equals(code) && farmRepository.existsByCode(code)) {
            throw new ConflictException("Mã trang trại '" + code + "' đã tồn tại!");
        }
        applyFarmFields(farm, req, code);
        Farm saved = farmRepository.save(farm);
        return FarmResponse.from(saved, listZonesByFarm(id));
    }

    @Transactional
    public void deactivateFarm(Long id) {
        Farm farm = farmRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy trang trại ID: " + id));
        farm.setStatus("INACTIVE");
        farmRepository.save(farm);
    }

    @Transactional
    public ZoneResponse createZone(ZoneRequest req) {
        String code = req.code().trim();
        if (zoneRepository.existsByCode(code)) {
            throw new ConflictException("Mã phân khu '" + code + "' đã tồn tại!");
        }
        Farm farm = farmRepository.findById(req.farmId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy trang trại ID: " + req.farmId()));
        Zone zone = new Zone();
        applyZoneFields(zone, farm, req, code);
        return ZoneResponse.from(zoneRepository.save(zone));
    }

    public List<ZoneResponse> listZones(Long farmId) {
        if (farmId != null) {
            return listZonesByFarm(farmId);
        }
        return zoneRepository.findAll(Sort.by("id").ascending()).stream()
                .map(ZoneResponse::from)
                .toList();
    }

    @Transactional
    public ZoneResponse updateZone(Long id, ZoneRequest req) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy phân khu ID: " + id));
        String code = req.code().trim();
        if (!zone.getCode().equals(code) && zoneRepository.existsByCode(code)) {
            throw new ConflictException("Mã phân khu '" + code + "' đã tồn tại!");
        }
        Farm farm = farmRepository.findById(req.farmId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy trang trại ID: " + req.farmId()));
        applyZoneFields(zone, farm, req, code);
        return ZoneResponse.from(zoneRepository.save(zone));
    }

    @Transactional
    public void deactivateZone(Long id) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy phân khu ID: " + id));
        zone.setStatus("INACTIVE");
        zoneRepository.save(zone);
    }

    private List<ZoneResponse> listZonesByFarm(Long farmId) {
        return zoneRepository.findByFarmIdOrderByIdAsc(farmId).stream()
                .map(ZoneResponse::from)
                .toList();
    }

    private void applyFarmFields(Farm farm, FarmRequest req, String code) {
        farm.setCode(code);
        farm.setName(req.name().trim());
        farm.setLocation(req.location() != null ? req.location().trim() : null);
        farm.setDescription(req.description() != null ? req.description().trim() : null);
        farm.setAreaHectares(req.areaHectares());
        farm.setStatus(req.status() != null && !req.status().isBlank() ? req.status().trim() : "ACTIVE");
    }

    private void applyZoneFields(Zone zone, Farm farm, ZoneRequest req, String code) {
        zone.setFarm(farm);
        zone.setCode(code);
        zone.setName(req.name().trim());
        zone.setCropType(req.cropType() != null ? req.cropType().trim() : null);
        zone.setDescription(req.description() != null ? req.description().trim() : null);
        zone.setStatus(req.status() != null && !req.status().isBlank() ? req.status().trim() : "ACTIVE");
    }
}
