# UAV-Assisted IoT Platform for Farm Monitoring and Sensor Data Collection

An IoT-based farm monitoring platform that uses UAV-mounted mobile gateways to collect environmental data from distributed sensor nodes, store measurements offline during network outages, synchronize with a central backend, and provide real-time monitoring, alerts, mission tracking, and reporting via a Web Dashboard.

<p align="center">
  <strong>IoT · UAV Mobile Gateway · Offline Store-and-Forward · Spring Boot · MySQL · React + TypeScript</strong>
</p>

---

## 1. Project Overview

The **UAV-Assisted IoT Platform** collects, validates, stores, and visualizes environmental data from distributed sensor nodes across agricultural zones (soil moisture, air temperature, air humidity, light intensity, pH, and water level).

Instead of requiring permanent Internet or fixed gateways across every field, UAV-mounted Mobile Gateways collect and authenticate data from sensor nodes, buffer measurements locally when offline, and synchronize reliably with the central server once connectivity is restored.

### Key Implemented Features (F01 – F20)

| Code | Feature | Implementation |
|---|---|---|
| **F01–F02** | Authentication (JWT) & User Management (RBAC: `ADMIN`, `OPERATOR`, `TECHNICIAN`) | `backend/iot-backend` (`/api/v1/auth/**`, `/api/v1/users/**`) |
| **F03** | Farm & Zone Management (CRUD) | `backend/iot-backend` (`/api/v1/farms`, `/api/v1/zones`) & `FarmsZonesView.tsx` |
| **F04, F06** | Overview Dashboard, Latest Sensor Values & History Charts (`24h` / `7d`) | `SensorDashboardController` + `src/dashboard/src/App.tsx` |
| **F05** | GPS Sensor Location Map & Status | `SensorMapView.tsx` |
| **F07** | Multi-Zone Metric Comparison (Min / Avg / Max) | `/api/v1/analytics/zone-comparison` + `ZoneComparisonView.tsx` |
| **F08–F10** | Configurable Alert Rules, Anomaly/Timeout/Battery Detection, Email & Alert History | `AlertController`, `AlertService`, `EmailNotificationService` + `AlertsView.tsx` |
| **F11** | Summary Reports & CSV Export | `/api/v1/reports/summary`, `/api/v1/reports/export/csv` + `ReportsView.tsx` |
| **F12–F13** | Full Device Management (`SENSOR`, `UAV`, `GATEWAY`) | `DeviceController` + `DevicesView.tsx` |
| **F14–F17** | UAV Mission Planning, Waypoints, Operational Notes & Collection Results | `MissionController`, `MissionService` + `MissionsView.tsx` |
| **F18–F20** | Sensor Discovery, HMAC-SHA256 Auth, Validation, Deduplication & Offline Queue Sync | `ReadingController` (`/api/v1/readings`, `/batch`) & `src/farm-sim` |

---

## 2. System Architecture

```mermaid
flowchart TB
    subgraph Farm["Farm Environment"]
        SN["Sensor Nodes<br/>6 Environmental Metrics + HMAC-SHA256"]
    end

    subgraph Edge["UAV Edge Layer (src/farm-sim)"]
        GW["UAV Mobile Gateway<br/>Discovery + Auth + Collector"]
        LOCAL[("Local JSONL Queue<br/>Store-and-Forward + Retry")]
    end

    subgraph Cloud["Central Backend (backend/iot-backend)"]
        API["Spring Boot 4 / Java<br/>REST API + Spring Security JWT"]
        DB[("MySQL 8<br/>uavdb")]
        ALERT["Alert Engine & SMTP"]
    end

    subgraph Frontend["Web Application (src/dashboard)"]
        UI["React 19 + TypeScript + Tailwind + Recharts"]
    end

    SN <-->|"Discovery / Packet v1"| GW
    GW --> LOCAL
    GW -->|"HTTP / JSON"| API
    API --> DB
    API --> ALERT
    UI <-->|"REST API + Bearer JWT"| API
```

---

## 3. Repository Structure

```text
UAV-Assisted-IoT-Platform-for-Farm-Monitoring-and-Sensor-Data-Collection/
├── backend/
│   ├── database/
│   │   ├── schema.sql               # MySQL 8 schema (users, farms, zones, devices, readings, alerts, missions)
│   │   └── database.md
│   └── iot-backend/                 # Spring Boot REST API + Spring Security JWT + JPA + Swagger UI
├── src/
│   ├── dashboard/                   # React + Vite + TypeScript Web Dashboard
│   └── farm-sim/                    # Java Sensor Node, UAV Gateway, Offline Queue & Alert Simulator
├── scripts/
│   ├── check-environment.ps1        # Environment checker (JDK 17+, Node.js, npm)
│   ├── run-demo.bat / run-demo.sh   # One-command integrated demo (farm-sim + dashboard)
│   └── verify-installation.ps1      # Full acceptance test & build verification script
├── docs/
│   ├── requirements/                # Functional & Non-Functional Requirements
│   ├── protocol/                    # Sensor-Gateway protocol specification
│   ├── deployment/                  # Deployment diagram
│   ├── ui/                          # Operator UI wireframe
│   └── installation-manual.md       # Detailed setup & demo guide
└── README.md
```

---

## 4. Quick Start & Demo

### Prerequisites
- **JDK 17+** (tested with JDK 17 / JDK 26)
- **Node.js 20+** and **npm**
- **MySQL 8** (required when running `backend/iot-backend`)

### Option A: Full End-to-End with Spring Boot Backend + MySQL (Recommended)

1. **Initialize MySQL Database:**
   Import `backend/database/schema.sql` into MySQL and seed an initial `ADMIN` user:
   ```sql
   USE uavdb;
   INSERT INTO users (username, password, full_name, email, role, status)
   VALUES ('admin', '123456', 'System Admin', 'admin@uavfarm.vn', 'ADMIN', 'ACTIVE');
   ```
   Configure your MySQL credentials in `backend/iot-backend/src/main/resources/application-local.properties`:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```

2. **Start the Spring Boot Backend:**
   ```powershell
   cd backend\iot-backend
   .\mvnw.cmd spring-boot:run
   ```
   Swagger UI is available at `http://localhost:8080/swagger-ui.html`.

3. **Start the React Web Dashboard:**
   ```powershell
   cd src\dashboard
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` and click **Đăng nhập Backend** in the sidebar to sign in with `admin` / `123456`.

### Option B: Integrated Simulator Demo (`src/farm-sim` + `src/dashboard`, no MySQL required)

```powershell
# Windows
.\scripts\run-demo.bat

# Linux / macOS
sh scripts/run-demo.sh
```
Then open `http://localhost:5173`. See [`docs/installation-manual.md`](docs/installation-manual.md) and [`src/farm-sim/README.md`](src/farm-sim/README.md) for offline-first queue/retry and simulator scenarios.

---

## 5. Testing & Verification

- **Backend Unit Tests (Spring Boot):**
  ```powershell
  cd backend\iot-backend
  .\mvnw.cmd test "-Dtest=*ServiceTest,*ValidatorTest"
  ```
- **Frontend Production Build:**
  ```powershell
  cd src\dashboard
  npm ci
  npm run build
  ```
- **Full Simulator + Dashboard Acceptance Suite (Windows):**
  ```powershell
  .\scripts\verify-installation.ps1
  ```

---

## 6. Out of Scope (v1)

- Direct UAV flight/motor control from the Web UI.
- AI-based autonomous flight path optimization or obstacle avoidance.
- Aerial crop image analysis or AI-based yield/weather prediction.
- Dedicated native mobile applications.

---

<p align="center">
  <strong>UAV-Assisted IoT Platform for Smart Farm Monitoring</strong>
</p>
