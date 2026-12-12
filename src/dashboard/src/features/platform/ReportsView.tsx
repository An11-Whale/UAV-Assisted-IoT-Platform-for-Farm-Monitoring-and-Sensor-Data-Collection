import { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, Filter } from 'lucide-react';
import { API_BASE_URL, apiFetch, buildHeaders } from '../../services/apiClient';

interface ReportResponse {
  type: string;
  total: number;
  rows: Record<string, unknown>[];
}

export function ReportsView() {
  const [reportType, setReportType] = useState<'readings' | 'devices' | 'alerts' | 'missions'>('readings');
  const [zone, setZone] = useState('');
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadReport = async () => {
    setError(null);
    try {
      const qs = new URLSearchParams({ type: reportType });
      if (zone.trim()) qs.set('zone', zone.trim());
      const data = await apiFetch<ReportResponse>(`/reports/summary?${qs.toString()}`);
      setRows(data.rows ?? []);
    } catch (err) {
      setRows([]);
      setError('Không tải được từ Backend (cần đăng nhập Backend): ' + (err as Error).message);
    }
  };

  useEffect(() => {
    loadReport();
  }, [reportType]);

  const handleExportCsv = async () => {
    const qs = new URLSearchParams({ type: reportType });
    if (zone.trim()) qs.set('zone', zone.trim());

    try {
      const res = await fetch(`${API_BASE_URL}/reports/export/csv?${qs.toString()}`, {
        headers: buildHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      downloadBlob(blob, `uav-report-${reportType}.csv`);
    } catch {
      // Fallback xuất CSV trực tiếp từ bảng đang hiển thị
      if (rows.length === 0) return;
      const keys = Object.keys(rows[0]);
      const csv = [
        keys.join(','),
        ...rows.map(r => keys.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')),
      ].join('\n');
      downloadBlob(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }), `uav-report-${reportType}.csv`);
    }
  };

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Báo cáo & Xuất dữ liệu (F11)
          </h2>
          <p className="text-xs text-slate-500">Lọc dữ liệu cảm biến, thiết bị, cảnh báo, nhiệm vụ và xuất file CSV.</p>
        </div>
        <button onClick={handleExportCsv}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer">
          <Download className="w-3.5 h-3.5" /> Xuất CSV
        </button>
      </div>

      <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-wrap items-center gap-2 text-xs">
        <select value={reportType} onChange={e => setReportType(e.target.value as typeof reportType)}
          className="px-3 py-1.5 border border-slate-200 rounded-lg bg-white font-medium">
          <option value="readings">Dữ liệu cảm biến (Readings)</option>
          <option value="devices">Trạng thái thiết bị (Devices)</option>
          <option value="alerts">Lịch sử cảnh báo (Alerts)</option>
          <option value="missions">Kết quả nhiệm vụ (Missions)</option>
        </select>
        <input placeholder="Lọc theo phân khu (vd: ZONE-A)" value={zone} onChange={e => setZone(e.target.value)}
          className="px-3 py-1.5 border border-slate-200 rounded-lg" />
        <button onClick={loadReport} className="px-3 py-1.5 bg-slate-800 text-white rounded-lg flex items-center gap-1 cursor-pointer">
          <Filter className="w-3.5 h-3.5" /> Lọc báo cáo
        </button>
      </div>

      {error && <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg text-xs">{error}</div>}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        {rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">Chưa có dữ liệu báo cáo cho bộ lọc hiện tại.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
              <tr>
                {columns.map(c => <th key={c} className="p-2.5">{c}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 50).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  {columns.map(c => <td key={c} className="p-2.5 font-mono text-[11px]">{String(row[c] ?? '--')}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
