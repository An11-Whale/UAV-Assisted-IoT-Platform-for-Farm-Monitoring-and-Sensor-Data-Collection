CREATE DATABASE IF NOT EXISTS uavdb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE uavdb;

CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(100),
    role       VARCHAR(20)  DEFAULT 'OPERATOR',   -- ADMIN | OPERATOR | TECHNICIAN
    status     VARCHAR(20)  DEFAULT 'ACTIVE',     -- ACTIVE | INACTIVE | LOCKED
    created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farms (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    code           VARCHAR(50)  NOT NULL UNIQUE,
    name           VARCHAR(120) NOT NULL,
    location       VARCHAR(200),
    description    VARCHAR(500),
    area_hectares  DOUBLE,
    status         VARCHAR(20)  DEFAULT 'ACTIVE', -- ACTIVE | INACTIVE
    created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS zones (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id      BIGINT       NOT NULL,
    code         VARCHAR(50)  NOT NULL UNIQUE,
    name         VARCHAR(120) NOT NULL,
    crop_type    VARCHAR(80),
    description  VARCHAR(500),
    status       VARCHAR(20)  DEFAULT 'ACTIVE',   -- ACTIVE | INACTIVE
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farm_id) REFERENCES farms(id)
);

CREATE TABLE IF NOT EXISTS devices (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_code  VARCHAR(50)  NOT NULL UNIQUE,
    name         VARCHAR(100),
    type         VARCHAR(20)  NOT NULL,           -- SENSOR | UAV | GATEWAY
    zone         VARCHAR(50),
    zone_id      BIGINT       NULL,
    latitude     DOUBLE,
    longitude    DOUBLE,
    battery_pct  DOUBLE       DEFAULT 100.0,
    status       VARCHAR(20)  DEFAULT 'ACTIVE',   -- ACTIVE | INACTIVE | MAINTENANCE
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zone_id) REFERENCES zones(id)
);

CREATE TABLE IF NOT EXISTS readings (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    measurement_id  VARCHAR(100) NOT NULL UNIQUE,
    device_id       BIGINT       NOT NULL,
    metric_type     VARCHAR(20)  NOT NULL,
    value           DOUBLE       NOT NULL,
    unit            VARCHAR(10),
    measured_at     TIMESTAMP    NOT NULL,
    received_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id),
    INDEX idx_reading_device_time (device_id, measured_at)
);

CREATE TABLE IF NOT EXISTS alert_rules (
    id                       BIGINT AUTO_INCREMENT PRIMARY KEY,
    metric_type              VARCHAR(30)  NOT NULL UNIQUE,
    min_value                DOUBLE,
    max_value                DOUBLE,
    offline_timeout_minutes  INT          DEFAULT 30,
    low_battery_pct          DOUBLE       DEFAULT 20.0,
    email_enabled            BOOLEAN      DEFAULT FALSE,
    recipient_email          VARCHAR(150),
    enabled                  BOOLEAN      DEFAULT TRUE,
    updated_at               TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alerts (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id        BIGINT       NULL,
    device_code      VARCHAR(50)  NOT NULL,
    zone             VARCHAR(50),
    rule_type        VARCHAR(30)  NOT NULL,       -- THRESHOLD | TIMEOUT | LOW_BATTERY
    metric_type      VARCHAR(30),
    severity         VARCHAR(20)  NOT NULL,       -- WARNING | CRITICAL
    status           VARCHAR(20)  DEFAULT 'OPEN', -- OPEN | ACKNOWLEDGED | RESOLVED | CLOSED
    message          VARCHAR(500) NOT NULL,
    triggered_value  DOUBLE,
    created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    closed_at        TIMESTAMP    NULL,
    FOREIGN KEY (device_id) REFERENCES devices(id),
    INDEX idx_alert_status_created (status, created_at)
);

CREATE TABLE IF NOT EXISTS alert_history (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    alert_id    BIGINT       NOT NULL,
    action      VARCHAR(30)  NOT NULL,            -- CREATED | ACKNOWLEDGED | RESOLVED | CLOSED | NOTE
    actor       VARCHAR(80)  NOT NULL,
    note        VARCHAR(500),
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (alert_id) REFERENCES alerts(id)
);

CREATE TABLE IF NOT EXISTS missions (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    farm_id        BIGINT       NULL,
    farm_name      VARCHAR(120),
    uav_device_id  BIGINT       NULL,
    uav_code       VARCHAR(50),
    status         VARCHAR(20)  DEFAULT 'PLANNED', -- PLANNED | IN_PROGRESS | COMPLETED | FAILED
    progress       INT          DEFAULT 0,
    scheduled_at   TIMESTAMP    NULL,
    created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    started_at     TIMESTAMP    NULL,
    finished_at    TIMESTAMP    NULL,
    FOREIGN KEY (farm_id) REFERENCES farms(id),
    FOREIGN KEY (uav_device_id) REFERENCES devices(id)
);

CREATE TABLE IF NOT EXISTS mission_sensors (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    mission_id  BIGINT  NOT NULL,
    device_id   BIGINT  NOT NULL,
    collected   BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (mission_id) REFERENCES missions(id),
    FOREIGN KEY (device_id)  REFERENCES devices(id),
    UNIQUE (mission_id, device_id)
);

CREATE TABLE IF NOT EXISTS mission_waypoints (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    mission_id      BIGINT       NOT NULL,
    waypoint_order  INT          NOT NULL,
    sensor_code     VARCHAR(50)  NOT NULL,
    sensor_name     VARCHAR(100),
    latitude        DOUBLE,
    longitude       DOUBLE,
    altitude        DOUBLE       DEFAULT 25.0,
    status          VARCHAR(20)  DEFAULT 'PENDING', -- PENDING | VISITED
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS mission_notes (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    mission_id  BIGINT       NOT NULL,
    author      VARCHAR(80)  NOT NULL,
    content     VARCHAR(500) NOT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);

CREATE TABLE IF NOT EXISTS mission_results (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    mission_id       BIGINT       NOT NULL,
    sensor_code      VARCHAR(50)  NOT NULL,
    sensor_name      VARCHAR(100),
    status           VARCHAR(20)  DEFAULT 'SUCCESS', -- SUCCESS | FAILED
    failure_reason   VARCHAR(300),
    soil_moisture    DOUBLE,
    air_temperature  DOUBLE,
    air_humidity     DOUBLE,
    ph               DOUBLE,
    signal_quality   VARCHAR(20)  DEFAULT 'EXCELLENT',
    collected_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mission_id) REFERENCES missions(id)
);
