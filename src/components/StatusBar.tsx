import React from 'react';
import { NoteStats, ThemeMode } from '../types';
import { Check } from 'lucide-react';
import { formatLastSavedTime } from '../utils/markdown';

interface StatusBarProps {
  stats: NoteStats;
  lastSavedAt: number | null;
  hasUnsavedChanges: boolean;
  theme?: ThemeMode;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  stats,
  lastSavedAt,
  hasUnsavedChanges,
  theme = 'dark',
}) => {
  const isSepia = theme === 'sepia';
  const isOled = theme === 'oled';

  const barBg = isSepia 
    ? 'bg-[#f4e4c1] border-[#e2d0ab] text-[#6f4e37]' 
    : isOled 
    ? 'bg-black border-zinc-800 text-zinc-500' 
    : 'bg-[#070a11] border-white/8 text-slate-500';

  return (
    <footer className={`h-8 px-4 border-t flex items-center justify-between text-[11px] font-mono select-none ${barBg}`}>
      <div className="flex items-center gap-3">
        {hasUnsavedChanges ? (
          <div className="flex items-center gap-1.5 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span className="whitespace-nowrap font-medium">Unsaved changes</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-slate-400">
            <Check size={12} className="text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">Saved {formatLastSavedTime(lastSavedAt)}</span>
          </div>
        )}

        <span aria-hidden="true" className="text-slate-700 hidden sm:inline">·</span>
        <span className="tabular-nums whitespace-nowrap hidden sm:inline">{stats.characters} chars</span>
        <span aria-hidden="true" className="text-slate-700 hidden sm:inline">·</span>
        <span className="tabular-nums whitespace-nowrap hidden sm:inline">{stats.lines} lines</span>
      </div>
    </footer>
  );
};
