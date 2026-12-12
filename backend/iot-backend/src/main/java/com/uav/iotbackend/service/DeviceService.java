package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.DeviceRequest;
import com.uav.iotbackend.dto.DeviceResponse;
import com.uav.iotbackend.entity.Device;
import com.uav.iotbackend.exception.BadRequestException;
import com.uav.iotbackend.exception.ConflictException;
import com.uav.iotbackend.exception.NotFoundException;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final ZoneRepository zoneRepository;

    @Transactional
    public DeviceResponse registerDevice(DeviceRequest req) {
        String code = req.deviceCode().trim();
        if (deviceRepository.existsByDeviceCode(code)) {
            throw new ConflictException("Mã thiết bị '" + code + "' đã tồn tại trong hệ thống!");
        }
        validateCoordinatePair(req.latitude(), req.longitude());

        Device device = new Device();
        applyFields(device, req, code);
        return DeviceResponse.from(deviceRepository.save(device));
    }

    public List<DeviceResponse> listDevices(String type, String zone, String status) {
        return deviceRepository.findAll(Sort.by("id").descending()).stream()
                .filter(d -> type == null || type.isBlank() || type.equalsIgnoreCase(d.getType()))
                .filter(d -> zone == null || zone.isBlank() || (d.getZone() != null && zone.equalsIgnoreCase(d.getZone())))
                .filter(d -> status == null || status.isBlank() || status.equalsIgnoreCase(d.getStatus()))
                .map(DeviceResponse::from)
                .toList();
    }

    public DeviceResponse getDeviceById(Long id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thiết bị với ID: " + id));
        return DeviceResponse.from(device);
    }

    @Transactional
    public DeviceResponse updateDevice(Long id, DeviceRequest req) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thiết bị với ID: " + id));
        String code = req.deviceCode().trim();
        if (!device.getDeviceCode().equals(code) && deviceRepository.existsByDeviceCode(code)) {
            throw new ConflictException("Mã thiết bị '" + code + "' đã tồn tại trong hệ thống!");
        }
        validateCoordinatePair(req.latitude(), req.longitude());
        applyFields(device, req, code);
        return DeviceResponse.from(deviceRepository.save(device));
    }

    @Transactional
    public void deactivateDevice(Long id) {
        Device device = deviceRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thiết bị với ID: " + id));
        device.setStatus("INACTIVE");
        deviceRepository.save(device);
    }

    private void validateCoordinatePair(Double latitude, Double longitude) {
        boolean hasLat = latitude != null;
        boolean hasLng = longitude != null;
        if (hasLat ^ hasLng) {
            throw new BadRequestException("Phải cung cấp đồng thời cả latitude và longitude, không được thiếu 1 trong 2");
        }
    }

    private void applyFields(Device device, DeviceRequest req, String code) {
        device.setDeviceCode(code);
        device.setName(req.name().trim());
        device.setType(req.type().trim().toUpperCase());

        String zoneName = req.zone() != null && !req.zone().isBlank() ? req.zone().trim() : null;
        if (req.zoneId() != null) {
            var z = zoneRepository.findById(req.zoneId())
                    .orElseThrow(() -> new NotFoundException("Không tìm thấy phân khu ID: " + req.zoneId()));
            device.setZoneId(z.getId());
            if (zoneName == null) {
                zoneName = z.getCode();
            }
        } else {
            device.setZoneId(null);
        }

        device.setZone(zoneName);
        device.setLatitude(req.latitude());
        device.setLongitude(req.longitude());
        device.setBatteryPct(req.batteryPct() != null ? req.batteryPct() : 100.0);
        device.setStatus(req.status() != null && !req.status().isBlank() ? req.status().trim().toUpperCase() : "ACTIVE");
    }
}
