package com.uav.iotbackend.service;

import com.uav.iotbackend.dto.MissionCreateRequest;
import com.uav.iotbackend.dto.MissionNoteRequest;
import com.uav.iotbackend.dto.MissionResponse;
import com.uav.iotbackend.dto.MissionStatusRequest;
import com.uav.iotbackend.entity.Mission;
import com.uav.iotbackend.entity.MissionNote;
import com.uav.iotbackend.entity.MissionResult;
import com.uav.iotbackend.entity.MissionWaypoint;
import com.uav.iotbackend.exception.NotFoundException;
import com.uav.iotbackend.repository.DeviceRepository;
import com.uav.iotbackend.repository.FarmRepository;
import com.uav.iotbackend.repository.MissionNoteRepository;
import com.uav.iotbackend.repository.MissionRepository;
import com.uav.iotbackend.repository.MissionResultRepository;
import com.uav.iotbackend.repository.MissionWaypointRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class MissionService {

    private final MissionRepository missionRepository;
    private final MissionWaypointRepository waypointRepository;
    private final MissionNoteRepository noteRepository;
    private final MissionResultRepository resultRepository;
    private final FarmRepository farmRepository;
    private final DeviceRepository deviceRepository;

    @Transactional
    public MissionResponse createMission(MissionCreateRequest req, String actor) {
        Mission m = new Mission();
        m.setName(req.name().trim());
        m.setFarmId(req.farmId());
        if (req.farmId() != null) {
            farmRepository.findById(req.farmId()).ifPresent(f -> m.setFarmName(f.getName()));
        }
        if (m.getFarmName() == null) {
            m.setFarmName(req.farmName() != null ? req.farmName().trim() : "Nông trại mặc định");
        }
        String uavCode = req.uavCode() != null && !req.uavCode().isBlank() ? req.uavCode().trim() : "UAV-AGRI-01";
        m.setUavCode(uavCode);
        deviceRepository.findByDeviceCode(uavCode).ifPresent(d -> m.setUavDeviceId(d.getId()));
        m.setStatus("PLANNED");
        m.setProgress(0);
        m.setScheduledAt(req.scheduledAt() != null ? req.scheduledAt().toInstant() : Instant.now());

        Mission saved = missionRepository.save(m);

        int order = 1;
        for (MissionCreateRequest.WaypointInput wpIn : req.waypoints()) {
            MissionWaypoint wp = new MissionWaypoint();
            wp.setMissionId(saved.getId());
            wp.setWaypointOrder(order++);
            wp.setSensorCode(wpIn.sensorCode().trim());
            wp.setSensorName(wpIn.sensorName() != null ? wpIn.sensorName().trim() : wpIn.sensorCode().trim());
            wp.setLatitude(wpIn.latitude());
            wp.setLongitude(wpIn.longitude());
            wp.setAltitude(wpIn.altitude() != null ? wpIn.altitude() : 25.0);
            wp.setStatus("PENDING");
            waypointRepository.save(wp);
        }

        addSystemNote(saved.getId(), actor, "Khởi tạo nhiệm vụ với " + req.waypoints().size() + " điểm waypoint.");
        return buildResponse(saved);
    }

    public List<MissionResponse> listMissions() {
        return missionRepository.findAll(Sort.by("id").descending()).stream()
                .map(this::buildResponse)
                .toList();
    }

    public MissionResponse getMission(Long id) {
        Mission m = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhiệm vụ ID: " + id));
        return buildResponse(m);
    }

    @Transactional
    public MissionResponse updateStatus(Long id, MissionStatusRequest req, String actor) {
        Mission m = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhiệm vụ ID: " + id));
        String status = req.status().trim().toUpperCase();
        m.setStatus(status);
        if ("IN_PROGRESS".equals(status) && m.getStartedAt() == null) {
            m.setStartedAt(Instant.now());
        } else if ("COMPLETED".equals(status) || "FAILED".equals(status)) {
            m.setFinishedAt(Instant.now());
            if ("COMPLETED".equals(status)) m.setProgress(100);
        }
        Mission saved = missionRepository.save(m);
        String noteText = (req.note() != null && !req.note().isBlank())
                ? req.note().trim()
                : "Cập nhật trạng thái nhiệm vụ sang " + status;
        addSystemNote(id, actor, noteText);
        return buildResponse(saved);
    }

    @Transactional
    public MissionResponse addNote(Long id, MissionNoteRequest req, String actor) {
        Mission m = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhiệm vụ ID: " + id));
        addSystemNote(m.getId(), actor, req.content().trim());
        return buildResponse(m);
    }

    @Transactional
    public MissionResponse advanceNextWaypoint(Long id, boolean failStep, String failureReason, String actor) {
        Mission m = missionRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhiệm vụ ID: " + id));
        List<MissionWaypoint> wps = waypointRepository.findByMissionIdOrderByWaypointOrderAsc(id);
        MissionWaypoint next = wps.stream()
                .filter(w -> "PENDING".equalsIgnoreCase(w.getStatus()))
                .findFirst()
                .orElse(null);

        if (next == null) {
            return buildResponse(m);
        }

        next.setStatus("VISITED");
        waypointRepository.save(next);

        MissionResult res = new MissionResult();
        res.setMissionId(id);
        res.setSensorCode(next.getSensorCode());
        res.setSensorName(next.getSensorName());
        res.setCollectedAt(Instant.now());
        if (failStep) {
            res.setStatus("FAILED");
            res.setFailureReason(failureReason != null && !failureReason.isBlank()
                    ? failureReason.trim() : "Mất tín hiệu LoRa tại waypoint");
            res.setSignalQuality("POOR");
        } else {
            res.setStatus("SUCCESS");
            res.setSoilMoisture(round1(52 + ThreadLocalRandom.current().nextDouble(18)));
            res.setAirTemperature(round1(22 + ThreadLocalRandom.current().nextDouble(6)));
            res.setAirHumidity(round1(68 + ThreadLocalRandom.current().nextDouble(16)));
            res.setPh(round1(5.8 + ThreadLocalRandom.current().nextDouble(1.0)));
            res.setSignalQuality("EXCELLENT");
        }
        resultRepository.save(res);

        long visited = wps.stream().filter(w -> "VISITED".equalsIgnoreCase(w.getStatus())).count();
        int progress = wps.isEmpty() ? 100 : (int) Math.round((visited * 100.0) / wps.size());
        m.setProgress(progress);
        if (m.getStartedAt() == null) m.setStartedAt(Instant.now());
        if (visited >= wps.size()) {
            m.setStatus("COMPLETED");
            m.setFinishedAt(Instant.now());
        } else {
            m.setStatus("IN_PROGRESS");
        }
        Mission saved = missionRepository.save(m);
        addSystemNote(id, actor, "UAV hoàn tất waypoint #" + next.getWaypointOrder()
                + " (" + next.getSensorCode() + ") - " + res.getStatus());
        return buildResponse(saved);
    }

    private void addSystemNote(Long missionId, String actor, String content) {
        MissionNote note = new MissionNote();
        note.setMissionId(missionId);
        note.setAuthor(actor != null && !actor.isBlank() ? actor : "operator");
        note.setContent(content);
        noteRepository.save(note);
    }

    private MissionResponse buildResponse(Mission m) {
        return MissionResponse.from(
                m,
                waypointRepository.findByMissionIdOrderByWaypointOrderAsc(m.getId()),
                noteRepository.findByMissionIdOrderByIdAsc(m.getId()),
                resultRepository.findByMissionIdOrderByIdAsc(m.getId())
        );
    }

    private double round1(double val) {
        return Math.round(val * 10.0) / 10.0;
    }
}
