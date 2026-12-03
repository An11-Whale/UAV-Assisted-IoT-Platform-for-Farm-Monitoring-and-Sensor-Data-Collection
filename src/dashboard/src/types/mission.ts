export type MissionStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED';

export interface Waypoint {
  id: string;
  order: number;
  sensorId: string;
  sensorName: string;
  latitude: number;
  longitude: number;
  altitude: number;
  status: 'PENDING' | 'VISITED';
}

export interface OperationalNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface MissionCollectionResult {
  sensorId: string;
  sensorName: string;
  collectedAt: string;
  soilMoisture: number;
  airTemperature: number;
  airHumidity: number;
  ph: number;
  signalQuality: 'EXCELLENT' | 'GOOD' | 'FAIR';
}

export interface Mission {
  id: string;
  name: string;
  farmId: string;
  farmName: string;
  uavId: string;
  status: MissionStatus;
  progress: number;
  scheduledAt: string;
  waypoints: Waypoint[];
  notes: OperationalNote[];
  results: MissionCollectionResult[];
}