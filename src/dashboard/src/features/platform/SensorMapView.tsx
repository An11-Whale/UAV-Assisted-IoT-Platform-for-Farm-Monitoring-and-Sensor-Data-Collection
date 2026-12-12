import { useState } from 'react';
import { MapPin, Battery, Radio } from 'lucide-react';
import type { SensorNode } from '../../types/sensor';

interface Props {
  sensors: SensorNode[];
}

const DEFAULT_COORDS: Record<string, { lat: number; lng: number }> = {
  'SN-A101': { lat: 11.9404, lng: 108.4583 },
  'SN-A102': { lat: 11.9412, lng: 108.4591 },
  'SN-B201': { lat: 11.9425, lng: 108.4605 },
  'SN-C301': { lat: 11.9438, lng: 108.4612 },
  'SN-W401': { lat: 11.9445, lng: 108.4620 },
  'NODE-001': { lat: 10.7774, lng: 106.7025 },
  'NODE-002': { lat: 10.7782, lng: 106.7035 },
  'NODE-003': { lat: 10.7790, lng: 106.7018 },
};

export function SensorMapView({ sensors }: Props) {
  const plotted = sensors.map((s, idx) => {
    const fallback = DEFAULT_COORDS[s.id] ?? {
      lat: 11.94 + idx * 0.0012,
      lng: 108.458 + (idx % 3) * 0.0015,
    };
    return {
      ...s,
      lat: s.latitude ?? fallback.lat,
      lng: s.longitude ?? fallback.lng,
    };
  });

  const [selectedId, setSelectedId] = useState<string>(plotted[0]?.id ?? '');
  const selected = plotted.find(p => p.id === selectedId) ?? plotted[0];

  const minLat = Math.min(...plotted.map(p => p.lat), 11.939);
  const maxLat = Math.max(...plotted.map(p => p.lat), 11.946);
  const minLng = Math.min(...plotted.map(p => p.lng), 108.457);
  const maxLng = Math.max(...plotted.map(p => p.lng), 108.464);

  const toPercentX = (lng: number) => 12 + ((lng - minLng) / Math.max(maxLng - minLng, 0.002)) * 76;
  const toPercentY = (lat: number) => 85 - ((lat - minLat) / Math.max(maxLat - minLat, 0.002)) * 70;

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" /> Bản đồ vị trí & trạng thái cảm biến (F05)
          </h2>
          <p className="text-xs text-slate-500">Hiển thị tọa độ GPS và trạng thái hoạt động của các nút cảm biến trên nông trại.</p>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Bình thường</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Cảnh báo</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Mất kết nối</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 bg-slate-900 rounded-xl border border-slate-800 relative h-[420px] overflow-hidden shadow-inner">
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: 'radial-gradient(#34d399 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="absolute top-3 left-3 bg-slate-800/80 text-slate-300 text-[10px] font-mono px-2.5 py-1 rounded border border-slate-700">
            GPS Grid • {plotted.length} Sensor Nodes
          </div>

          {plotted.map(p => {
            const x = toPercentX(p.lng);
            const y = toPercentY(p.lat);
            const isSelected = selected?.id === p.id;
            const color =
              p.status === 'NORMAL' ? 'bg-emerald-500 ring-emerald-400/40' :
              p.status === 'WARNING' || p.status === 'CRITICAL' ? 'bg-amber-500 ring-amber-400/40' :
              'bg-slate-400 ring-slate-400/30';

            return (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none`}
              >
                <div className={`w-5 h-5 rounded-full ${color} ring-4 flex items-center justify-center shadow-lg transition-transform ${isSelected ? 'scale-125 ring-white/80' : 'hover:scale-110'}`}>
                  <Radio className="w-2.5 h-2.5 text-white" />
                </div>
                <div className="mt-1 px-1.5 py-0.5 rounded bg-slate-950/90 text-white text-[10px] font-mono whitespace-nowrap border border-slate-700">
                  {p.id}
                </div>
              </button>
            );
          })}
        </div>

        <div className="col-span-12 lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase">Chi tiết vị trí nút cảm biến</h3>
          {selected ? (
            <div className="space-y-3 text-xs">
              <div>
                <div className="font-mono text-emerald-700 font-bold">{selected.id}</div>
                <div className="font-bold text-sm text-slate-900">{selected.name}</div>
                <div className="text-slate-500">{selected.zoneName}</div>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 font-mono space-y-1">
                <div>Latitude: <b>{selected.lat.toFixed(6)}</b></div>
                <div>Longitude: <b>{selected.lng.toFixed(6)}</b></div>
                <div className="flex items-center gap-1"><Battery className="w-3.5 h-3.5 text-emerald-600" /> Pin: <b>{selected.batteryPct}%</b></div>
                <div>Trạng thái: <b>{selected.status}</b></div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400">Chưa có cảm biến nào.</div>
          )}
        </div>
      </div>
    </div>
  );
}
