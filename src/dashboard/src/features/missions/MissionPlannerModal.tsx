import { useState } from 'react';
import { X, Plus, Trash2, MapPin, Plane, CheckSquare, Square } from 'lucide-react';
import { MOCK_FARMS, MOCK_AVAILABLE_SENSORS } from '../../mocks/mockMissions';
import type { Mission, Waypoint } from '../../types/mission';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreateMission: (mission: Mission) => void;
}

export function MissionPlannerModal({ isOpen, onClose, onCreateMission }: Props) {
  const [missionName, setMissionName] = useState('Custom UAV Sensor Sweep');
  const [selectedFarmId, setSelectedFarmId] = useState(MOCK_FARMS[0].id);
  const [uavId, setUavId] = useState('UAV-AGRI-01');
  const [selectedSensorIds, setSelectedSensorIds] = useState<string[]>(['SN-01', 'SN-02']);
  const [waypoints, setWaypoints] = useState<Waypoint[]>([
    { id: 'wp-init-1', order: 1, sensorId: 'SN-01', sensorName: 'Strawberry Zone A - Node 01', latitude: 11.9404, longitude: 108.4583, altitude: 25, status: 'PENDING' },
    { id: 'wp-init-2', order: 2, sensorId: 'SN-02', sensorName: 'Strawberry Zone A - Node 02', latitude: 11.9412, longitude: 108.4591, altitude: 25, status: 'PENDING' },
  ]);

  if (!isOpen) return null;

  // SCRUM-86: Toggle sensor selection and auto-sync waypoint list
  const toggleSensor = (sensorId: string) => {
    const exists = selectedSensorIds.includes(sensorId);
    if (exists) {
      setSelectedSensorIds(prev => prev.filter(id => id !== sensorId));
      setWaypoints(prev =>
        prev.filter(wp => wp.sensorId !== sensorId).map((wp, idx) => ({ ...wp, order: idx + 1 }))
      );
    } else {
      const sensor = MOCK_AVAILABLE_SENSORS.find(s => s.id === sensorId);
      if (!sensor) return;
      setSelectedSensorIds(prev => [...prev, sensorId]);
      setWaypoints(prev => [
        ...prev,
        {
          id: `wp-${Date.now()}-${sensorId}`,
          order: prev.length + 1,
          sensorId: sensor.id,
          sensorName: sensor.name,
          latitude: sensor.lat,
          longitude: sensor.lng,
          altitude: 25,
          status: 'PENDING',
        },
      ]);
    }
  };

  // SCRUM-87: Update waypoint coordinates or altitude
  const updateWaypoint = (id: string, field: 'latitude' | 'longitude' | 'altitude', value: number) => {
    setWaypoints(prev => prev.map(wp => (wp.id === id ? { ...wp, [field]: value } : wp)));
  };

  const removeWaypoint = (id: string, sensorId: string) => {
    setSelectedSensorIds(prev => prev.filter(sId => sId !== sensorId));
    setWaypoints(prev => prev.filter(wp => wp.id !== id).map((wp, idx) => ({ ...wp, order: idx + 1 })));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const farm = MOCK_FARMS.find(f => f.id === selectedFarmId) || MOCK_FARMS[0];
    const newMission: Mission = {
      id: `MSN-2026-00${Math.floor(Math.random() * 90 + 10)}`,
      name: missionName.trim() || 'Untitled UAV Mission',
      farmId: farm.id,
      farmName: farm.name,
      uavId,
      status: 'PLANNED',
      progress: 0,
      scheduledAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      waypoints,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: 'Operator (HS)',
          timestamp: new Date().toTimeString().slice(0, 5),
          content: `Mission created with ${waypoints.length} configured waypoints.`,
        },
      ],
      results: [],
    };
    onCreateMission(newMission);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Plane className="w-4 h-4 -rotate-45" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900">Create New UAV Flight Mission</h2>
              <p className="text-xs text-slate-500">Select target farm, sensor nodes, and configure flight waypoints</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* SCRUM-86: Farm & UAV Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mission Name</label>
              <input
                type="text"
                required
                value={missionName}
                onChange={e => setMissionName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Farm (SCRUM-86)</label>
              <select
                value={selectedFarmId}
                onChange={e => setSelectedFarmId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {MOCK_FARMS.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned UAV Unit</label>
              <select
                value={uavId}
                onChange={e => setUavId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="UAV-AGRI-01">UAV-AGRI-01 (Quadcopter)</option>
                <option value="UAV-AGRI-02">UAV-AGRI-02 (Long-Range)</option>
              </select>
            </div>
          </div>

          {/* SCRUM-86: Sensor Selection Checklist */}
          <div>
            <label className="block font-semibold text-slate-700 mb-2">
              Select Target Sensors for Data Collection ({selectedSensorIds.length} selected)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MOCK_AVAILABLE_SENSORS.map(sensor => {
                const checked = selectedSensorIds.includes(sensor.id);
                return (
                  <button
                    type="button"
                    key={sensor.id}
                    onClick={() => toggleSensor(sensor.id)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition ${
                      checked ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {checked ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                      <div>
                        <div className="font-semibold">{sensor.id} - {sensor.name}</div>
                        <div className="text-[11px] text-slate-400">{sensor.zone} • GPS: {sensor.lat}, {sensor.lng}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SCRUM-87: Waypoint Configuration Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                Flight Waypoints Configuration (SCRUM-87)
              </label>
              <span className="text-[11px] text-slate-400">Adjust coordinates & flight altitude (meters)</span>
            </div>

            {waypoints.length === 0 ? (
              <div className="p-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 text-slate-400">
                Select at least one sensor above to generate flight waypoints.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Target Node</th>
                      <th className="py-2 px-3">Latitude</th>
                      <th className="py-2 px-3">Longitude</th>
                      <th className="py-2 px-3">Altitude (m)</th>
                      <th className="py-2 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {waypoints.map(wp => (
                      <tr key={wp.id}>
                        <td className="py-2 px-3 font-mono font-bold text-slate-700">{wp.order}</td>
                        <td className="py-2 px-3 font-medium text-slate-800">{wp.sensorId}</td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            step="0.0001"
                            value={wp.latitude}
                            onChange={e => updateWaypoint(wp.id, 'latitude', parseFloat(e.target.value))}
                            className="w-24 px-2 py-1 border border-slate-200 rounded font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            step="0.0001"
                            value={wp.longitude}
                            onChange={e => updateWaypoint(wp.id, 'longitude', parseFloat(e.target.value))}
                            className="w-24 px-2 py-1 border border-slate-200 rounded font-mono"
                          />
                        </td>
                        <td className="py-2 px-3">
                          <input
                            type="number"
                            min={5}
                            max={120}
                            value={wp.altitude}
                            onChange={e => updateWaypoint(wp.id, 'altitude', parseInt(e.target.value, 10))}
                            className="w-16 px-2 py-1 border border-slate-200 rounded font-mono"
                          />
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => removeWaypoint(wp.id, wp.sensorId)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={waypoints.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> Save & Schedule Mission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}