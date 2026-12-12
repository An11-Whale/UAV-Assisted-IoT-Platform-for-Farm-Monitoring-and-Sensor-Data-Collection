import { useEffect, useState } from 'react';
import { Bell, ShieldAlert, CheckCircle2, Settings, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

interface AlertHistoryItem {
  id: number;
  action: string;
  actor: string;
  note?: string;
  createdAt?: string;
}

interface AlertItem {
  id: number;
  deviceCode: string;
  zone?: string;
  ruleType: string;
  metricType?: string;
  severity: string;
  status: string;
  message: string;
  triggeredValue?: number;
  createdAt?: string;
  history: AlertHistoryItem[];
}

interface AlertRuleItem {
  id?: number;
  metricType: string;
  minValue: number;
  maxValue: number;
  offlineTimeoutMinutes: number;
  lowBatteryPct: number;
  emailEnabled: boolean;
  recipientEmail?: string;
  enabled: boolean;
}

const FALLBACK_ALERTS: AlertItem[] = [
  {
    id: 1,
    deviceCode: 'SN-A102',
    zone: 'ZONE-A',
    ruleType: 'THRESHOLD',
    metricType: 'SOIL_MOISTURE',
    severity: 'WARNING',
    status: 'OPEN',
    message: 'SOIL_MOISTURE vượt ngưỡng cho phép tại SN-A102: 21.5 % (ngưỡng 30.0 - 70.0)',
    triggeredValue: 21.5,
    history: [{ id: 1, action: 'CREATED', actor: 'system', note: 'Tự động phát hiện vượt ngưỡng' }],
  },
];

export function AlertsView() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [rules, setRules] = useState<AlertRuleItem[]>([]);
  const [noteById, setNoteById] = useState<Record<number, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const [metricType, setMetricType] = useState('SOIL_MOISTURE');
  const [minValue, setMinValue] = useState('30');
  const [maxValue, setMaxValue] = useState('70');
  const [timeoutMin, setTimeoutMin] = useState('30');
  const [lowBattery, setLowBattery] = useState('20');
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');

  const loadData = async () => {
    try {
      const [a, r] = await Promise.all([
        apiFetch<AlertItem[]>('/alerts'),
        apiFetch<AlertRuleItem[]>('/alert-rules'),
      ]);
      setAlerts(a);
      setRules(r);
    } catch {
      setAlerts(FALLBACK_ALERTS);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const payload: AlertRuleItem = {
      metricType,
      minValue: Number(minValue),
      maxValue: Number(maxValue),
      offlineTimeoutMinutes: Number(timeoutMin) || 30,
      lowBatteryPct: Number(lowBattery) || 20,
      emailEnabled,
      recipientEmail: recipientEmail.trim() || undefined,
      enabled: true,
    };
    try {
      await apiFetch('/alert-rules', { method: 'PUT', body: JSON.stringify(payload) });
      setMessage('Đã lưu cấu hình ngưỡng cảnh báo.');
      await loadData();
    } catch (err) {
      setRules(prev => [...prev.filter(r => r.metricType !== metricType), payload]);
      setMessage('Lưu cục bộ / Lỗi API: ' + (err as Error).message);
    }
  };

  const handleUpdateStatus = async (id: number, status: 'ACKNOWLEDGED' | 'RESOLVED' | 'CLOSED') => {
    const note = noteById[id] || `Chuyển trạng thái sang ${status}`;
    try {
      await apiFetch(`/alerts/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      });
      await loadData();
    } catch {
      setAlerts(prev =>
        prev.map(a =>
          a.id === id
            ? { ...a, status, history: [...a.history, { id: Date.now(), action: status, actor: 'operator', note }] }
            : a
        )
      );
    }
  };

  const handleCheckTimeouts = async () => {
    try {
      const res = await apiFetch<{ newTimeoutAlerts: number }>(`/alerts/check-timeouts?timeoutMinutes=${timeoutMin}`, {
        method: 'POST',
      });
      setMessage(`Đã kiểm tra mất cập nhật: phát sinh ${res.newTimeoutAlerts} cảnh báo mới.`);
      await loadData();
    } catch (err) {
      setMessage('Lỗi kiểm tra timeout: ' + (err as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" /> Cấu hình & Quản lý Cảnh báo (F08, F09, F10)
          </h2>
          <p className="text-xs text-slate-500">Thiết lập ngưỡng chỉ số, thời gian mất cập nhật, ngưỡng pin yếu, email và xử lý/đóng cảnh báo.</p>
        </div>
        <button onClick={handleCheckTimeouts}
          className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" /> Quét mất kết nối
        </button>
      </div>

      {message && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs">{message}</div>}

      <form onSubmit={handleSaveRule} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
          <Settings className="w-3.5 h-3.5" /> Cấu hình ngưỡng cảnh báo (F09)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
          <select value={metricType} onChange={e => setMetricType(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white">
            <option value="SOIL_MOISTURE">SOIL_MOISTURE</option>
            <option value="TEMPERATURE">TEMPERATURE</option>
            <option value="HUMIDITY">HUMIDITY</option>
            <option value="LIGHT">LIGHT</option>
            <option value="PH">PH</option>
            <option value="WATER_LEVEL">WATER_LEVEL</option>
          </select>
          <input type="number" step="0.1" placeholder="Min" value={minValue} onChange={e => setMinValue(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg" />
          <input type="number" step="0.1" placeholder="Max" value={maxValue} onChange={e => setMaxValue(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg" />
          <input type="number" placeholder="Timeout (phút)" value={timeoutMin} onChange={e => setTimeoutMin(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg" />
          <input type="number" placeholder="Pin yếu (%)" value={lowBattery} onChange={e => setLowBattery(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg" />
          <input type="email" placeholder="Email nhận cảnh báo" value={recipientEmail} onChange={e => setRecipientEmail(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" checked={emailEnabled} onChange={e => setEmailEnabled(e.target.checked)} />
            Bật gửi Email thông báo khi có cảnh báo (F10)
          </label>
          <button type="submit" className="px-3.5 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg cursor-pointer">
            Lưu quy tắc cảnh báo
          </button>
        </div>
        {rules.length > 0 && (
          <div className="text-[11px] text-slate-500 pt-1">
            Quy tắc đã lưu: {rules.map(r => `${r.metricType} [${r.minValue}..${r.maxValue}]`).join(' • ')}
          </div>
        )}
      </form>

      <div className="space-y-3">
        {alerts.map(a => (
          <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className={`w-4 h-4 ${a.severity === 'CRITICAL' ? 'text-rose-600' : 'text-amber-600'}`} />
                <span className="font-mono font-bold text-xs text-slate-900">{a.deviceCode}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">{a.ruleType}</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${a.status === 'CLOSED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {a.status}
                </span>
              </div>
              <div className="flex gap-1.5 text-[11px]">
                <button onClick={() => handleUpdateStatus(a.id, 'ACKNOWLEDGED')} className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 cursor-pointer">Tiếp nhận</button>
                <button onClick={() => handleUpdateStatus(a.id, 'RESOLVED')} className="px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer">Đã xử lý</button>
                <button onClick={() => handleUpdateStatus(a.id, 'CLOSED')} className="px-2 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1 cursor-pointer">
                  <CheckCircle2 className="w-3 h-3" /> Đóng
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-800">{a.message}</p>
            <input
              placeholder="Ghi chú xử lý cảnh báo..."
              value={noteById[a.id] ?? ''}
              onChange={e => setNoteById(prev => ({ ...prev, [a.id]: e.target.value }))}
              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
            {a.history && a.history.length > 0 && (
              <div className="bg-slate-50 rounded-lg p-2 space-y-1 text-[11px] text-slate-600">
                <div className="font-semibold text-slate-500 uppercase text-[10px]">Lịch sử xử lý</div>
                {a.history.map(h => (
                  <div key={h.id}>
                    <b>{h.action}</b> bởi <span className="font-mono">{h.actor}</span>: {h.note || '--'}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
