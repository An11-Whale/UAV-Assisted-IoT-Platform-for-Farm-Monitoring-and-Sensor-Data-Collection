import { Plane, Radio, Activity } from 'lucide-react';

interface SidebarProps {
  activeTab: 'sensors' | 'missions';
  onSelectTab: (tab: 'sensors' | 'missions') => void;
}

export function Sidebar({ activeTab, onSelectTab }: SidebarProps) {
  return (
    <aside className="w-48 bg-[#0f172a] text-slate-300 flex flex-col justify-between p-3 border-r border-slate-800 shadow-md shrink-0">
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
            Navigation
          </div>

          <button
            onClick={() => onSelectTab('sensors')}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md font-medium transition text-xs cursor-pointer ${
              activeTab === 'sensors'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Sensor Monitoring</span>
          </button>

          <button
            onClick={() => onSelectTab('missions')}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md font-medium transition text-xs cursor-pointer ${
              activeTab === 'missions'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Plane className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">UAV Missions</span>
          </button>

          <button
            onClick={() => onSelectTab('sensors')}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-slate-400 hover:bg-slate-800/80 hover:text-white transition text-xs cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">System Overview</span>
          </button>
        </nav>
      </div>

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
        <p className="text-[9px] text-slate-400 leading-tight">
          Last sync: <b>07:45</b> (OK)
        </p>
      </div>
    </aside>
  );
}