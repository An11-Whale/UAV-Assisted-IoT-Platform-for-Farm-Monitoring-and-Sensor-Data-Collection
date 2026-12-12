import { useEffect, useState } from 'react';
import { Map, Plus, Edit3, Trash2, CheckCircle2, Layers } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface ZoneItem {
  id: number;
  farmId: number;
  farmName?: string;
  code: string;
  name: string;
  cropType?: string;
  description?: string;
  status: string;
}

interface FarmItem {
  id: number;
  code: string;
  name: string;
  location?: string;
  description?: string;
  areaHectares?: number;
  status: string;
  zones: ZoneItem[];
}

const FALLBACK_FARMS: FarmItem[] = [
  {
    id: 1,
    code: 'FARM-01',
    name: 'Nông trại Công nghệ cao Đà Lạt #01',
    location: 'Đà Lạt, Lâm Đồng',
    description: 'Khu canh tác dâu tây và cà phê đồi',
    areaHectares: 15.5,
    status: 'ACTIVE',
    zones: [
      { id: 1, farmId: 1, code: 'ZONE-A', name: 'Khu Dâu Tây A', cropType: 'Dâu tây', status: 'ACTIVE' },
      { id: 2, farmId: 1, code: 'ZONE-B', name: 'Khu Cà Phê Đồi B', cropType: 'Cà phê', status: 'ACTIVE' },
    ],
  },
];

export function FarmsZonesView() {
  const [farms, setFarms] = useState<FarmItem[]>([]);
  const [usingMock, setUsingMock] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [farmCode, setFarmCode] = useState('');
  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmArea, setFarmArea] = useState('10');
  const [editingFarmId, setEditingFarmId] = useState<number | null>(null);

  const [zoneFarmId, setZoneFarmId] = useState<number>(1);
  const [zoneCode, setZoneCode] = useState('');
  const [zoneName, setZoneName] = useState('');
  const [zoneCrop, setZoneCrop] = useState('');

  const loadFarms = async () => {
    try {
      const data = await apiFetch<FarmItem[]>('/farms');
      setFarms(data);
      setUsingMock(false);
      if (data.length > 0) setZoneFarmId(data[0].id);
    } catch {
      setFarms(FALLBACK_FARMS);
      setUsingMock(true);
      setZoneFarmId(FALLBACK_FARMS[0].id);
    }
  };

  useEffect(() => {
    loadFarms();
  }, []);

  const handleSaveFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      code: farmCode.trim(),
      name: farmName.trim(),
      location: farmLocation.trim() || null,
      areaHectares: Number(farmArea) || 0,
      status: 'ACTIVE',
    };
    try {
      if (editingFarmId) {
        await apiFetch(`/farms/${editingFarmId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setMessage('Đã cập nhật trang trại.');
      } else {
        await apiFetch('/farms', { method: 'POST', body: JSON.stringify(payload) });
        setMessage('Đã tạo trang trại mới.');
      }
      setFarmCode('');
      setFarmName('');
      setFarmLocation('');
      setEditingFarmId(null);
      await loadFarms();
    } catch (err) {
      if (usingMock) {
        const nextId = Date.now();
        setFarms(prev => [...prev, { id: nextId, ...payload, location: payload.location ?? undefined, zones: [] }]);
        setMessage('Đã thêm trên chế độ Demo cục bộ (Backend chưa bật/chưa đăng nhập).');
      } else {
        setMessage('Lỗi: ' + (err as Error).message);
      }
    }
  };

  const handleDeactivateFarm = async (id: number) => {
    try {
      await apiFetch(`/farms/${id}`, { method: 'DELETE' });
      await loadFarms();
    } catch {
      setFarms(prev => prev.map(f => (f.id === id ? { ...f, status: 'INACTIVE' } : f)));
    }
  };

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload = {
      farmId: zoneFarmId,
      code: zoneCode.trim(),
      name: zoneName.trim(),
      cropType: zoneCrop.trim() || null,
      status: 'ACTIVE',
    };
    try {
      await apiFetch('/zones', { method: 'POST', body: JSON.stringify(payload) });
      setZoneCode('');
      setZoneName('');
      setZoneCrop('');
      setMessage('Đã tạo phân khu mới.');
      await loadFarms();
    } catch (err) {
      if (usingMock) {
        setFarms(prev =>
          prev.map(f =>
            f.id === zoneFarmId
              ? { ...f, zones: [...f.zones, { id: Date.now(), farmId: f.id, code: payload.code, name: payload.name, cropType: payload.cropType ?? undefined, status: 'ACTIVE' }] }
              : f
          )
        );
        setMessage('Đã thêm phân khu ở chế độ Demo.');
      } else {
        setMessage('Lỗi: ' + (err as Error).message);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Map className="w-4 h-4 text-emerald-600" /> Quản lý Trang trại & Phân khu (F03)
          </h2>
          <p className="text-xs text-slate-500">Tạo, cập nhật danh mục trang trại và các phân khu canh tác.</p>
        </div>
        {usingMock && (
          <span className="text-[11px] bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full">
            Chế độ Demo cục bộ (cần đăng nhập Backend để lưu MySQL)
          </span>
        )}
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form onSubmit={handleSaveFarm} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {editingFarmId ? 'Cập nhật trang trại' : 'Thêm trang trại mới'}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Mã (vd: FARM-02)" value={farmCode} onChange={e => setFarmCode(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
            <input required placeholder="Tên trang trại" value={farmName} onChange={e => setFarmName(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
            <input placeholder="Địa điểm" value={farmLocation} onChange={e => setFarmLocation(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
            <input type="number" step="0.1" placeholder="Diện tích (ha)" value={farmArea} onChange={e => setFarmArea(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> {editingFarmId ? 'Lưu cập nhật' : 'Tạo trang trại'}
            </button>
            {editingFarmId && (
              <button type="button" onClick={() => { setEditingFarmId(null); setFarmCode(''); setFarmName(''); }}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg cursor-pointer">Hủy</button>
            )}
          </div>
        </form>

        <form onSubmit={handleCreateZone} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Thêm phân khu vào trang trại</h3>
          <div className="grid grid-cols-2 gap-2">
            <select value={zoneFarmId} onChange={e => setZoneFarmId(Number(e.target.value))}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white">
              {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <input required placeholder="Mã phân khu (vd: ZONE-C)" value={zoneCode} onChange={e => setZoneCode(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
            <input required placeholder="Tên phân khu" value={zoneName} onChange={e => setZoneName(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
            <input placeholder="Loại cây trồng" value={zoneCrop} onChange={e => setZoneCrop(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg" />
          </div>
          <button type="submit" className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer">
            <Layers className="w-3.5 h-3.5" /> Tạo phân khu
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {farms.map(f => (
          <div key={f.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded">{f.code}</span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${f.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {f.status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 mt-1">{f.name}</h4>
                <p className="text-xs text-slate-500">{f.location || 'Chưa cập nhật địa điểm'} • {f.areaHectares ?? '--'} ha</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditingFarmId(f.id); setFarmCode(f.code); setFarmName(f.name); setFarmLocation(f.location || ''); }}
                  className="p-1.5 text-slate-500 hover:text-emerald-600 cursor-pointer" title="Sửa">
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDeactivateFarm(f.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600 cursor-pointer" title="Vô hiệu hóa">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-2 space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Phân khu ({f.zones?.length || 0})</div>
              {(!f.zones || f.zones.length === 0) ? (
                <div className="text-xs text-slate-400 italic">Chưa có phân khu nào.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {f.zones.map(z => (
                    <div key={z.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-800">{z.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{z.code} • {z.cropType || 'Chung'}</div>
                      </div>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
