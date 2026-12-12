import type { Mission, UavMission } from '../types/mission';

export const MOCK_FARMS = [
  { id: 'farm-01', name: 'High-Tech Agricultural Zone #01 (Da Lat)' },
  { id: 'farm-02', name: 'Organic Coffee Highland Farm #02' },
  { id: 'farm-03', name: 'Hydroponic Greenhouse Complex #03' },
];

export const MOCK_AVAILABLE_SENSORS = [
  { id: 'SN-01', name: 'Strawberry Zone A - Node 01', zone: 'Zone A', lat: 11.9404, lng: 108.4583 },
  { id: 'SN-02', name: 'Strawberry Zone A - Node 02', zone: 'Zone A', lat: 11.9412, lng: 108.4591 },
  { id: 'SN-03', name: 'Hill Coffee - Node 03', zone: 'Zone B', lat: 11.9425, lng: 108.4605 },
  { id: 'SN-04', name: 'Nursery Greenhouse - Node 04', zone: 'Zone C', lat: 11.9438, lng: 108.4612 },
  { id: 'SN-05', name: 'Hydroponic Bay - Node 05', zone: 'Zone D', lat: 11.9445, lng: 108.4620 },
];

export const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'MSN-2026-001',
    name: 'Morning Zone A & B Telemetry Sweep',
    farmId: 'farm-01',
    farmName: 'High-Tech Agricultural Zone #01 (Da Lat)',
    uavId: 'UAV-AGRI-01',
    status: 'COMPLETED',
    progress: 100,
    scheduledAt: '2026-12-03 07:30',
    waypoints: [
      { id: 'wp-1', order: 1, sensorId: 'SN-01', sensorName: 'Strawberry Zone A - Node 01', latitude: 11.9404, longitude: 108.4583, altitude: 25, status: 'VISITED' },
      { id: 'wp-2', order: 2, sensorId: 'SN-02', sensorName: 'Strawberry Zone A - Node 02', latitude: 11.9412, longitude: 108.4591, altitude: 25, status: 'VISITED' },
      { id: 'wp-3', order: 3, sensorId: 'SN-03', sensorName: 'Hill Coffee - Node 03', latitude: 11.9425, longitude: 108.4605, altitude: 30, status: 'VISITED' },
    ],
    notes: [
      { id: 'n-1', author: 'Operator (HS)', timestamp: '07:32', content: 'Pre-flight battery check passed (98%). Light wind 6 km/h.' },
      { id: 'n-2', author: 'Operator (HS)', timestamp: '07:45', content: 'All 3 sensor nodes synced cleanly without packet loss.' },
    ],
    results: [
      { sensorId: 'SN-01', sensorName: 'Strawberry Zone A - Node 01', collectedAt: '07:36:12', soilMoisture: 62.4, airTemperature: 23.5, airHumidity: 74, ph: 6.2, signalQuality: 'EXCELLENT' },
      { sensorId: 'SN-02', sensorName: 'Strawberry Zone A - Node 02', collectedAt: '07:39:45', soilMoisture: 58.1, airTemperature: 24.0, airHumidity: 72, ph: 6.4, signalQuality: 'EXCELLENT' },
      { sensorId: 'SN-03', sensorName: 'Hill Coffee - Node 03', collectedAt: '07:43:18', soilMoisture: 49.8, airTemperature: 25.2, airHumidity: 68, ph: 5.9, signalQuality: 'GOOD' },
    ],
  },
  {
    id: 'MSN-2026-002',
    name: 'Afternoon Greenhouse & Hydroponic Inspection',
    farmId: 'farm-01',
    farmName: 'High-Tech Agricultural Zone #01 (Da Lat)',
    uavId: 'UAV-AGRI-02',
    status: 'IN_PROGRESS',
    progress: 50,
    scheduledAt: '2026-12-03 16:00',
    waypoints: [
      { id: 'wp-4', order: 1, sensorId: 'SN-04', sensorName: 'Nursery Greenhouse - Node 04', latitude: 11.9438, longitude: 108.4612, altitude: 20, status: 'VISITED' },
      { id: 'wp-5', order: 2, sensorId: 'SN-05', sensorName: 'Hydroponic Bay - Node 05', latitude: 11.9445, longitude: 108.4620, altitude: 20, status: 'PENDING' },
    ],
    notes: [
      { id: 'n-3', author: 'Operator (HS)', timestamp: '16:02', content: 'UAV en route to Waypoint #2. Maintaining 20m altitude.' },
    ],
    results: [
      { sensorId: 'SN-04', sensorName: 'Nursery Greenhouse - Node 04', collectedAt: '16:06:10', soilMoisture: 71.0, airTemperature: 26.1, airHumidity: 80, ph: 6.5, signalQuality: 'EXCELLENT' },
    ],
  },
];

export const MOCK_MISSIONS: UavMission[] = [
    {
        id: 'MSN-2026-001',
        flightCode: 'FLIGHT-ALPHA-01',
        uavId: 'UAV-AGRI-01 (Cánh bằng VTOL)',
        status: 'COMPLETED',
        targetZone: 'Khu Trồng Dâu Tây A & Khu Cà Phê Đồi',
        totalNodes: 3,
        collectedNodes: 3,
        batteryStart: 98,
        batteryCurrent: 76,
        startedAt: '2026-11-06T07:15:00',
        completedAt: '2026-11-06T07:45:00',
        altitudeMeters: 45,
        speedMs: 8.5,
        nodeDetails: [
            {
                nodeId: 'SN-A101',
                nodeName: 'Cảm biến Đất & Vi Khí Hậu 01',
                zoneName: 'Khu Trồng Dâu Tây A',
                syncState: 'SYNCED_BACKEND',
                loraRssi: -78,
                collectedAt: '2026-11-06T07:22:15',
                syncedToBackendAt: '2026-11-06T07:45:10',
                recordsCount: 48
            },
            {
                nodeId: 'SN-A102',
                nodeName: 'Cảm biến Đất 02 (Cảnh báo khô hạn)',
                zoneName: 'Khu Trồng Dâu Tây A',
                syncState: 'SYNCED_BACKEND',
                loraRssi: -82,
                collectedAt: '2026-11-06T07:26:40',
                syncedToBackendAt: '2026-11-06T07:45:12',
                recordsCount: 48
            },
            {
                nodeId: 'SN-W401',
                nodeName: 'Cảm biến Hồ Thủy Canh & pH',
                zoneName: 'Khu Thủy Canh Dinh Dưỡng',
                syncState: 'SYNCED_BACKEND',
                loraRssi: -71,
                collectedAt: '2026-11-06T07:34:05',
                syncedToBackendAt: '2026-11-06T07:45:18',
                recordsCount: 52
            }
        ]
    },
    {
        id: 'MSN-2026-002',
        flightCode: 'FLIGHT-BETA-02',
        uavId: 'UAV-AGRI-02 (Hexacopter)',
        status: 'IN_PROGRESS',
        targetZone: 'Khu Ươm Giống & Khu Sườn Đồi B',
        totalNodes: 3,
        collectedNodes: 1,
        batteryStart: 100,
        batteryCurrent: 84,
        startedAt: '2026-11-06T11:10:00',
        altitudeMeters: 35,
        speedMs: 6.2,
        nodeDetails: [
            {
                nodeId: 'SN-B201',
                nodeName: 'Cảm biến Cà Phê B (Vừa thu nhận LoRa)',
                zoneName: 'Khu Cà Phê Sườn Đồi',
                syncState: 'COLLECTED_OFFLINE',
                loraRssi: -85,
                collectedAt: '2026-11-06T11:18:22',
                recordsCount: 36
            },
            {
                nodeId: 'SN-C301',
                nodeName: 'Node Mới Lắp Đặt C1 (Đang bay đến)',
                zoneName: 'Khu Ươm Giống Mới',
                syncState: 'PENDING_COLLECTION',
                recordsCount: 0
            },
            {
                nodeId: 'SN-C302',
                nodeName: 'Cảm biến Nhà Kính Vi Sinh',
                zoneName: 'Khu Ươm Giống Mới',
                syncState: 'PENDING_COLLECTION',
                recordsCount: 0
            }
        ]
    },
    {
        id: 'MSN-2026-003',
        flightCode: 'FLIGHT-GAMMA-03',
        uavId: 'UAV-AGRI-01 (Cánh bằng VTOL)',
        status: 'SCHEDULED',
        targetZone: 'Toàn bộ 4 phân khu nông trại (Bay quét chiều)',
        totalNodes: 5,
        collectedNodes: 0,
        batteryStart: 100,
        batteryCurrent: 100,
        altitudeMeters: 50,
        speedMs: 10.0,
        nodeDetails: [
            { nodeId: 'SN-A101', nodeName: 'Cảm biến Đất & Vi Khí Hậu 01', zoneName: 'Khu Trồng Dâu Tây A', syncState: 'PENDING_COLLECTION', recordsCount: 0 },
            { nodeId: 'SN-A102', nodeName: 'Cảm biến Đất 02', zoneName: 'Khu Trồng Dâu Tây A', syncState: 'PENDING_COLLECTION', recordsCount: 0 },
            { nodeId: 'SN-B201', nodeName: 'Cảm biến Cà Phê B', zoneName: 'Khu Cà Phê Sườn Đồi', syncState: 'PENDING_COLLECTION', recordsCount: 0 },
            { nodeId: 'SN-C301', nodeName: 'Node Mới Lắp Đặt C1', zoneName: 'Khu Ươm Giống Mới', syncState: 'PENDING_COLLECTION', recordsCount: 0 },
            { nodeId: 'SN-W401', nodeName: 'Cảm biến Hồ Thủy Canh & pH', zoneName: 'Khu Thủy Canh Dinh Dưỡng', syncState: 'PENDING_COLLECTION', recordsCount: 0 }
        ]
    }
];