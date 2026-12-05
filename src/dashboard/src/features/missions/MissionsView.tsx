import { useState } from 'react';
import { Plus, Plane, CheckCircle2, Clock, PlayCircle } from 'lucide-react';
import { INITIAL_MISSIONS } from '../../mocks/mockMissions';
import type { Mission } from '../../types/mission';
import { MissionPlannerModal } from './MissionPlannerModal';
import { MissionDetailPanel } from './MissionDetailPanel';

export function MissionsView() {
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [selectedMissionId, setSelectedMissionId] = useState<string>(INITIAL_MISSIONS[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selectedMission = missions.find(m => m.id === selectedMissionId) || missions[0];

  const handleCreateMission = (newMission: Mission) => {
    setMissions(prev => [newMission, ...prev]);
    setSelectedMissionId(newMission.id);
  };

  // Simulate UAV visiting next waypoint, updating progress & generating sensor collection result
  const handleSimulateStep = (missionId: string) => {
    setMissions(prev =>
      prev.map(m => {
        if (m.id !== missionId) return m;
        const nextIdx = m.waypoints.findIndex(wp => wp.status === 'PENDING');
        if (nextIdx === -1) return m;

        const targetWp = m.waypoints[nextIdx];
        const updatedWaypoints = m.waypoints.map((wp, idx) =>
          idx === nextIdx ? { ...wp, status: 'VISITED' as const } : wp
        );
        const visitedCount = updatedWaypoints.filter(wp => wp.status === 'VISITED').length;
        const newProgress = Math.round((visitedCount / updatedWaypoints.length) * 100);
        const isDone = visitedCount === updatedWaypoints.length;

        const newResult = {
          sensorId: targetWp.sensorId,
          sensorName: targetWp.sensorName,
          collectedAt: new Date().toTimeString().slice(0, 8),
          soilMoisture: Number((55 + Math.random() * 15).toFixed(1)),
          airTemperature: Number((23 + Math.random() * 4).toFixed(1)),
          airHumidity: Math.round(70 + Math.random() * 12),
          ph: Number((6.0 + Math.random() * 0.6).toFixed(1)),
          signalQuality: 'EXCELLENT' as const,
        };

        return {
          ...m,
          status: isDone ? 'COMPLETED' : 'IN_PROGRESS',
          progress: newProgress,
          waypoints: updatedWaypoints,
          results: [...m.results, newResult],
        };
      })
    );
  };

  const handleAddNote = (missionId: string, content: string) => {
    setMissions(prev =>
      prev.map(m =>
        m.id === missionId
          ? {
              ...m,
              notes: [
                ...m.notes,
                {
                  id: `note-${Date.now()}`,
                  author: 'Operator (HS)',
                  timestamp: new Date().toTimeString().slice(0, 5),
                  content,
                },
              ],
            }
          : m
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-slate-900">UAV Flight Mission Planning & Execution</h2>
          <p className="text-xs text-slate-500">
            Configure farm flight paths, track live mission progress, and inspect collected sensor telemetry
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Flight Mission
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-12 gap-4 items-start">
        {/* Left List: Missions */}
        <div className="col-span-12 lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-3 border-b border-slate-100 bg-slate-50/60">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">
              Scheduled & Active Missions ({missions.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {missions.map(m => {
              const active = m.id === selectedMission.id;
              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMissionId(m.id)}
                  className={`p-3.5 cursor-pointer transition border-l-4 ${
                    active ? 'bg-emerald-50/70 border-emerald-600' : 'hover:bg-slate-50 border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {m.id}
                    </span>
                    {m.status === 'COMPLETED' && (
                      <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Completed
                      </span>
                    )}
                    {m.status === 'IN_PROGRESS' && (
                      <span className="text-[11px] font-medium text-amber-700 flex items-center gap-1">
                        <PlayCircle className="w-3 h-3" /> In Progress ({m.progress}%)
                      </span>
                    )}
                    {m.status === 'PLANNED' && (
                      <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Planned
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-xs text-slate-900 mt-1.5">{m.name}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span className="flex items-center gap-1"><Plane className="w-3 h-3" /> {m.uavId}</span>
                    <span>{m.waypoints.length} waypoints</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="col-span-12 lg:col-span-8">
          {selectedMission && (
            <MissionDetailPanel
              mission={selectedMission}
              onSimulateStep={handleSimulateStep}
              onAddNote={handleAddNote}
            />
          )}
        </div>
      </div>

      <MissionPlannerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateMission={handleCreateMission}
      />
    </div>
  );
}