import type { Mission } from '../types/mission';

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