import {
  Plane,
  Radio,
  MapPin,
  BarChart3,
  Map,
  Cpu,
  Bell,
  FileSpreadsheet,
  LogIn,
  LogOut,
} from 'lucide-react';
import type { AuthUser } from '../services/apiClient';

export type NavTab =
  | 'sensors'
  | 'map'
  | 'comparison'
  | 'farms'
  | 'devices'
  | 'alerts'
  | 'missions'
  | 'reports';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  authUser: AuthUser | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Radio }> = [
  { id: 'sensors', label: 'Giám sát cảm biến', icon: Radio },
  { id: 'map', label: 'Bản đồ GPS (F05)', icon: MapPin },
  { id: 'comparison', label: 'So sánh phân khu (F07)', icon: BarChart3 },
  { id: 'farms', label: 'Trang trại & Khu (F03)', icon: Map },
  { id: 'devices', label: 'Cảm biến & UAV (F12-13)', icon: Cpu },
  { id: 'alerts', label: 'Cảnh báo (F08-10)', icon: Bell },
  { id: 'missions', label: 'Nhiệm vụ UAV (F14-17)', icon: Plane },
  { id: 'reports', label: 'Báo cáo & CSV (F11)', icon: FileSpreadsheet },
];

export function Sidebar({ activeTab, onSelectTab, authUser, onOpenLogin, onLogout }: SidebarProps) {
  return (
    <aside className="w-52 bg-[#0f172a] text-slate-300 flex flex-col justify-between p-3 border-r border-slate-800 shadow-md shrink-0">
      <div className="space-y-4">
        <div className="flex items-center gap-2 px-1 pt-0.5">
          <div className="h-7 w-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Plane className="w-3.5 h-3.5 -rotate-45" />
          </div>
          <div>
            <div className="font-bold text-white text-xs tracking-tight leading-none">AeroFarm</div>
            <div className="text-[9px] text-slate-400 mt-0.5">UAV IoT Platform</div>
          </div>
        </div>

        <nav className="space-y-0.5 text-xs font-normal">
          <div className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1">
            Chức năng hệ thống
          </div>

          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md font-medium transition text-xs cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2">
        {authUser ? (
          <div className="bg-slate-800/70 border border-slate-700/60 rounded-lg p-2 space-y-1">
            <div className="text-[11px] font-semibold text-white truncate">{authUser.username}</div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-emerald-400">{authUser.role}</span>
              <button onClick={onLogout} className="text-[10px] text-rose-400 hover:underline flex items-center gap-1 cursor-pointer">
                <LogOut className="w-3 h-3" /> Thoát
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenLogin}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" /> Đăng nhập Backend
          </button>
        )}

        <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-2 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium text-slate-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              UAV Gateway
            </span>
            <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-1 rounded">
              READY
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
