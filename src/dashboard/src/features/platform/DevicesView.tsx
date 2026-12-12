import { useEffect, useState } from 'react';
import { Cpu, Plane, Wifi, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface DeviceItem {
  id: number;
  deviceCode: string;
  name: string;
  type: 'SENSOR' | 'UAV' | 'GATEWAY';
  zone?: string;
  latitude?: number;
  longitude?: number;
  batteryPct?: number;
  status: string;
}

const FALLBACK_DEVICES: DeviceItem[] = [
  { id: 1, deviceCode: 'SENSOR-001', name: 'Cảm biến Dâu Tây A1', type: 'SENSOR', zone: 'ZONE-A', latitude: 11.9404, longitude: 108.4583, batteryPct: 88, status: 'ACTIVE' },
  { id: 2, deviceCode: 'UAV-AGRI-01', name: 'UAV VTOL Thu thập #01', type: 'UAV', zone: 'ALL', latitude: 11.9415, longitude: 108.4592, batteryPct: 95, status: 'ACTIVE' },
  { id: 3, deviceCode: 'GW-MOBILE-01', name: 'Gateway Di động LoRa #01', type: 'GATEWAY', zone: 'ALL', latitude: 11.9415, longitude: 108.4592, batteryPct: 92, status: 'ACTIVE' },
];

export function DevicesView() {
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [message, setMessage] = useState<string | null>(null);

  const [deviceCode, setDeviceCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'SENSOR' | 'UAV' | 'GATEWAY'>('SENSOR');
  const [zone, setZone] = useState('ZONE-A');
  const [latitude, setLatitude] = useState('11.9404');
  const [longitude, setLongitude] = useState('108.4583');

  const loadDevices = async () => {
    try {
      const data = await apiFetch<DeviceItem[]>('/devices');
      setDevices(data);
    } catch {
      setDevices(FALLBACK_DEVICES);
    }
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      deviceCode: deviceCode.trim(),
      name: name.trim(),
      type,
      zone: zone.trim() || null,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      batteryPct: 100,
      status: 'ACTIVE',
    };
    try {
      await apiFetch('/devices', { method: 'POST', body: JSON.stringify(payload) });
      setDeviceCode('');
      setName('');
      setMessage('Đăng ký thiết bị thành công.');
      await loadDevices();
    } catch (err) {
      setMessage('Lưu cục bộ / Lỗi API: ' + (err as Error).message);
      setDevices(prev => [{ id: Date.now(), ...payload, zone: payload.zone ?? undefined, latitude: payload.latitude ?? undefined, longitude: payload.longitude ?? undefined }, ...prev]);
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await apiFetch(`/devices/${id}`, { method: 'DELETE' });
      await loadDevices();
    } catch {
      setDevices(prev => prev.map(d => (d.id === id ? { ...d, status: 'INACTIVE' } : d)));
    }
  };

  const filtered = devices.filter(d => typeFilter === 'ALL' || d.type === typeFilter);

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-600" /> Quản lý Cảm biến, UAV & Gateway (F12, F13)
          </h2>
          <p className="text-xs text-slate-500">Đăng ký, gán phân khu, theo dõi tọa độ và trạng thái thiết bị.</p>
        </div>
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs">
          {['ALL', 'SENSOR', 'UAV', 'GATEWAY'].map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${typeFilter === t ? 'bg-white font-semibold text-emerald-700 shadow-xs' : 'text-slate-600'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {message && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs">{message}</div>}

      <form onSubmit={handleRegister} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-xs font-bold text-slate-700 uppercase">Đăng ký thiết bị mới</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input required placeholder="Mã thiết bị" value={deviceCode} onChange={e => setDeviceCode(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg" />
          <input required placeholder="Tên thiết bị" value={name} onChange={e => setName(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg" />
          <select value={type} onChange={e => setType(e.target.value as 'SENSOR' | 'UAV' | 'GATEWAY')}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white">
            <option value="SENSOR">SENSOR</option>
            <option value="UAV">UAV</option>
            <option value="GATEWAY">GATEWAY</option>
          </select>
          <input placeholder="Phân khu" value={zone} onChange={e => setZone(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg" />
          <input placeholder="Latitude" value={latitude} onChange={e => setLatitude(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg" />
          <input placeholder="Longitude" value={longitude} onChange={e => setLongitude(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg" />
        </div>
        <button type="submit" className="px-3.5 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Đăng ký thiết bị
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
            <tr>
              <th className="p-3">Mã thiết bị</th>
              <th className="p-3">Tên</th>
              <th className="p-3">Loại</th>
              <th className="p-3">Phân khu</th>
              <th className="p-3">Tọa độ GPS</th>
              <th className="p-3">Pin</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(d => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="p-3 font-mono font-bold text-slate-800">{d.deviceCode}</td>
                <td className="p-3 text-slate-700">{d.name}</td>
                <td className="p-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {d.type === 'UAV' ? <Plane className="w-3 h-3" /> : d.type === 'GATEWAY' ? <Wifi className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}
                    {d.type}
                  </span>
                </td>
                <td className="p-3">{d.zone || '--'}</td>
                <td className="p-3 font-mono text-[11px]">{d.latitude != null ? `${d.latitude.toFixed(4)}, ${d.longitude?.toFixed(4)}` : '--'}</td>
                <td className="p-3">{d.batteryPct ?? 100}%</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${d.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {d.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => handleDeactivate(d.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer" title="Vô hiệu hóa">
                    <Trash2 className="w-3.5 h-3.5 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
