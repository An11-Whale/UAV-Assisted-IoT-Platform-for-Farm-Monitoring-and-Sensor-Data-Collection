package com.uav.iotbackend.repository;

import com.uav.iotbackend.entity.AlertHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertHistoryRepository extends JpaRepository<AlertHistory, Long> {
    List<AlertHistory> findByAlertIdOrderByIdAsc(Long alertId);
}
