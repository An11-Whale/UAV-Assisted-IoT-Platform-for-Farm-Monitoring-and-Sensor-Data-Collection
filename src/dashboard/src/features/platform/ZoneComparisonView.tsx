import { useEffect, useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { apiFetch } from '../../services/apiClient';
import type { SensorNode } from '../../types/sensor';

interface Props {
  sensors: SensorNode[];
}

interface ZoneStatsRow {
  zone: string;
  metricType: string;
  sampleCount: number;
  avg: number;
  min: number;
  max: number;
}

const METRICS = [
  { key: 'SOIL_MOISTURE', sensorKey: 'soilMoisture', label: 'Độ ẩm đất (%)' },
  { key: 'TEMPERATURE', sensorKey: 'airTemperature', label: 'Nhiệt độ (°C)' },
  { key: 'HUMIDITY', sensorKey: 'airHumidity', label: 'Độ ẩm không khí (%)' },
  { key: 'LIGHT', sensorKey: 'lightIntensity', label: 'Ánh sáng (Lux)' },
  { key: 'PH', sensorKey: 'ph', label: 'Độ pH' },
  { key: 'WATER_LEVEL', sensorKey: 'waterLevel', label: 'Mực nước (cm)' },
] as const;

export function ZoneComparisonView({ sensors }: Props) {
  const [selectedMetric, setSelectedMetric] = useState<string>('SOIL_MOISTURE');
  const [selectedZones, setSelectedZones] = useState<string[]>([]);
  const [apiRows, setApiRows] = useState<ZoneStatsRow[] | null>(null);

  const allZones = useMemo(() => {
    const map = new Map<string, string>();
    sensors.forEach(s => map.set(s.zoneId, s.zoneName));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sensors]);

  useEffect(() => {
    if (selectedZones.length === 0 && allZones.length > 0) {
      setSelectedZones(allZones.map(z => z.id));
    }
  }, [allZones, selectedZones.length]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiFetch<ZoneStatsRow[]>(`/analytics/zone-comparison?metric=${selectedMetric}`);
        if (active && data.length > 0) setApiRows(data);
        else if (active) setApiRows(null);
      } catch {
        if (active) setApiRows(null);
      }
    })();
    return () => { active = false; };
  }, [selectedMetric]);

  const metricMeta = METRICS.find(m => m.key === selectedMetric) ?? METRICS[0];

  const chartData = useMemo(() => {
    if (apiRows && apiRows.length > 0) {
      return apiRows.filter(r => selectedZones.length === 0 || selectedZones.includes(r.zone));
    }
    const grouped = new Map<string, number[]>();
    sensors.forEach(s => {
      if (!selectedZones.includes(s.zoneId)) return;
      const val = s.metrics[metricMeta.sensorKey]?.value;
      if (val != null) {
        const list = grouped.get(s.zoneName) ?? [];
        list.push(val);
        grouped.set(s.zoneName, list);
      }
    });
    return Array.from(grouped.entries()).map(([zone, vals]) => {
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      return {
        zone,
        metricType: selectedMetric,
        sampleCount: vals.length,
        avg: Number(avg.toFixed(2)),
        min: Math.min(...vals),
        max: Math.max(...vals),
      };
    });
  }, [apiRows, sensors, selectedZones, metricMeta.sensorKey, selectedMetric]);

  const toggleZone = (id: string) => {
    setSelectedZones(prev => (prev.includes(id) ? prev.filter(z => z !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" /> So sánh dữ liệu giữa các phân khu (F07)
          </h2>
          <p className="text-xs text-slate-500">Chọn phân khu và chỉ số để đối chiếu giá trị trung bình, nhỏ nhất và lớn nhất.</p>
        </div>
        <select value={selectedMetric} onChange={e => setSelectedMetric(e.target.value)}
          className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white font-medium">
          {METRICS.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
        </select>
      </div>

      <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap gap-2 items-center text-xs">
        <span className="font-semibold text-slate-600">Chọn phân khu:</span>
        {allZones.map(z => (
          <button key={z.id} onClick={() => toggleZone(z.id)}
            className={`px-2.5 py-1 rounded-full border cursor-pointer ${selectedZones.includes(z.id) ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}>
            {z.name}
          </button>
        ))}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="zone" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="min" name="Min" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            <Bar dataKey="avg" name="Trung bình" fill="#059669" radius={[4, 4, 0, 0]} />
            <Bar dataKey="max" name="Max" fill="#d97706" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
