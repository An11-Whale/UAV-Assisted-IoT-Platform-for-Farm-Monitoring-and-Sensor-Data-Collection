import { useState } from 'react';
import {
  Play,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Database,
  Navigation,
  Sparkles,
} from 'lucide-react';
import type { Mission } from '../../types/mission';

interface Props {
  mission: Mission;
  onSimulateStep: (missionId: string) => void;
  onAddNote: (missionId: string, content: string) => void;
}

export function MissionDetailPanel({ mission, onSimulateStep, onAddNote }: Props) {
  const [noteInput, setNoteInput] = useState('');

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(mission.id, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div className="space-y-4">
      {/* SCRUM-90: Mission Progress Tracking */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {mission.id}
              </span>
              <span className="text-xs text-slate-500">• {mission.uavId}</span>
            </div>
            <h3 className="font-bold text-sm text-slate-900 mt-1">{mission.name}</h3>
            <p className="text-xs text-slate-500">{mission.farmName}</p>
          </div>

          {mission.status !== 'COMPLETED' ? (
            <button
              onClick={() => onSimulateStep(mission.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {mission.status === 'PLANNED' ? 'Start Flight & Sync Next Waypoint' : 'Advance Next Waypoint'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Mission Completed
            </span>
          )}
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
              Flight Progress Tracking (SCRUM-90)
            </span>
            <span className="font-mono font-bold text-emerald-700">{mission.progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${mission.progress}%` }}
            />
          </div>
        </div>

        {/* Waypoint Timeline Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          {mission.waypoints.map(wp => (
            <div
              key={wp.id}
              className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                wp.status === 'VISITED'
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div>
                <div className="font-bold">WP #{wp.order} • {wp.sensorId}</div>
                <div className="text-[11px] text-slate-500 font-mono">Alt: {wp.altitude}m</div>
              </div>
              {wp.status === 'VISITED' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SCRUM-91: Mission Collection Results */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            Mission Collection Results (SCRUM-91)
          </h4>
          <span className="text-[11px] text-slate-400">{mission.results.length} records synced</span>
        </div>

        {mission.results.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 space-y-1">
            <Sparkles className="w-4 h-4 text-slate-400 mx-auto" />
            <p className="font-medium text-slate-700">No telemetry collected yet</p>
            <p>Start the UAV flight mission above to collect sensor readings at each waypoint.</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 uppercase">
                <tr>
                  <th className="py-2 px-3">Sensor Node</th>
                  <th className="py-2 px-3">Synced At</th>
                  <th className="py-2 px-3">Soil Moisture</th>
                  <th className="py-2 px-3">Air Temp</th>
                  <th className="py-2 px-3">Humidity</th>
                  <th className="py-2 px-3">pH</th>
                  <th className="py-2 px-3">Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mission.results.map(res => (
                  <tr key={res.sensorId} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-800">{res.sensorId}</td>
                    <td className="py-2 px-3 font-mono text-slate-500">{res.collectedAt}</td>
                    <td className="py-2 px-3 font-mono font-bold text-blue-700">{res.soilMoisture}%</td>
                    <td className="py-2 px-3 font-mono font-bold text-amber-700">{res.airTemperature}°C</td>
                    <td className="py-2 px-3 font-mono">{res.airHumidity}%</td>
                    <td className="py-2 px-3 font-mono">{res.ph}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {res.signalQuality}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SCRUM-89: Mission Operational Notes */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-emerald-600" />
          Mission Operational Notes (SCRUM-89)
        </h4>

        <div className="space-y-2 max-h-40 overflow-y-auto">
          {mission.notes.map(note => (
            <div key={note.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
                <span className="font-semibold text-slate-700">{note.author}</span>
                <span className="font-mono">{note.timestamp}</span>
              </div>
              <p className="text-slate-700">{note.content}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleNoteSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Add flight log or operational observation..."
            value={noteInput}
            onChange={e => setNoteInput(e.target.value)}
            className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium rounded-lg transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Add Note
          </button>
        </form>
      </div>
    </div>
  );
}