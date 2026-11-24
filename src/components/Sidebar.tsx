import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Pin, 
  FileText, 
  X,
  Clock,
  ArrowDownAZ,
  Save,
  Check,
  Moon,
  Sun,
  Eye
} from 'lucide-react';
import { NotePage, SortField, SortOrder, ThemeMode } from '../types';
import { sortNotes, replaceArrows } from '../utils/markdown';

interface SidebarProps {
  notes: NotePage[];
  activeNoteId: string;
  onSelectNote: (id: string) => void;
  onCreateNote: () => void;
  onTogglePin: (id: string) => void;
  onSave: () => void;
  isSavedFeedback: boolean;
  hasUnsavedChanges: boolean;
  sortBy: SortField;
  sortOrder: SortOrder;
  dateOrder?: SortOrder;
  nameOrder?: SortOrder;
  onSetSortBy: (field: SortField) => void;
  onSetSortOrder: (order: SortOrder) => void;
  onToggleSort?: (field: SortField) => void;
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  notes,
  activeNoteId,
  onSelectNote,
  onCreateNote,
  onTogglePin,
  onSave,
  isSavedFeedback,
  hasUnsavedChanges,
  sortBy,
  sortOrder,
  dateOrder,
  nameOrder,
  onSetSortBy,
  onSetSortOrder,
  onToggleSort,
  theme,
  onSelectTheme,
  isOpen,
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotes = notes.filter((note) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
  });

  const sortedNotes = sortNotes(filteredNotes, sortBy, sortOrder);

  const pinnedNotes = sortedNotes.filter((n) => n.isPinned);
  const otherNotes = sortedNotes.filter((n) => !n.isPinned);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const isSepia = theme === 'sepia';
  const isOled = theme === 'oled';

  const renderNoteItem = (note: NotePage) => {
    const isActive = note.id === activeNoteId;
    const contentSample = note.content.length > 600 ? note.content.slice(0, 600) : note.content;
    const previewText = contentSample
      .replace(/[#*`_~>\-[\]]/g, '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(1, 3)
      .join(' ')
      .trim() || 'Empty page';

    let itemBg = 'bg-transparent border-transparent text-slate-400 hover:bg-[#111726] hover:text-slate-200';
    if (isSepia) {
      itemBg = isActive
        ? 'bg-[#e2d2b4] border-[#cbb793] text-[#3c2415] shadow-xs'
        : 'bg-transparent border-transparent text-[#6f4e37] hover:bg-[#ebdaba] hover:text-[#2a180e]';
    } else if (isOled) {
      itemBg = isActive
        ? 'bg-[#18181b] border-zinc-700 text-slate-100 shadow-xs'
        : 'bg-transparent border-transparent text-slate-400 hover:bg-[#09090b] hover:text-slate-200';
    } else {
      itemBg = isActive
        ? 'bg-[#151c2d] border-indigo-500/40 text-slate-100 shadow-sm'
        : 'bg-transparent border-transparent text-slate-400 hover:bg-[#111726] hover:text-slate-200';
    }

    return (
      <div
        key={note.id}
        onClick={() => {
          onSelectNote(note.id);
          onCloseMobile();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onSelectNote(note.id);
            onCloseMobile();
          }
        }}
        className={`group relative flex flex-col gap-1 p-3 rounded-lg cursor-pointer transition-all border text-left ${itemBg}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={`font-medium text-sm truncate flex-1 ${isSepia ? 'text-[#3c2415]' : 'text-slate-200'}`}>
            {replaceArrows(note.title || 'Untitled')}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin(note.id);
              }}
              title={note.isPinned ? 'Unpin page' : 'Pin page'}
              aria-label={note.isPinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
              className={`p-1 rounded transition-colors cursor-pointer ${
                note.isPinned 
                  ? 'text-indigo-400 opacity-100' 
                  : isSepia 
                  ? 'text-[#a18268] hover:text-[#3c2415] opacity-60 group-hover:opacity-100' 
                  : 'text-slate-600 hover:text-slate-300 opacity-60 group-hover:opacity-100'
              }`}
            >
              <Pin 
                size={13} 
                className={note.isPinned ? 'fill-indigo-400 text-indigo-400' : 'text-slate-500 opacity-60 stroke-[1.5]'} 
              />
            </button>
          </div>
        </div>

        <p className={`text-xs line-clamp-1 break-words ${isSepia ? 'text-[#7d5d44]' : 'text-slate-500'}`}>
          {previewText}
        </p>

        <div className={`flex items-center gap-2 text-[11px] mt-0.5 ${isSepia ? 'text-[#96775d]' : 'text-slate-500'}`}>
          <span>{formatDate(note.updatedAt)}</span>
          {note.isPinned && (
            <>
              <span aria-hidden="true">·</span>
              <span className={isSepia ? 'text-[#b45309] font-medium' : 'text-indigo-400'}>Pinned</span>
            </>
          )}
        </div>
      </div>
    );
  };

  const sidebarBgClass = isSepia 
    ? 'bg-[#f4e4c1] border-[#e2d0ab] text-[#3c2415]' 
    : isOled 
    ? 'bg-black border-zinc-800 text-slate-100' 
    : 'bg-[#070a11] border-white/8 text-slate-100';

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 border-r flex flex-col transition-all duration-200 ease-out select-none ${sidebarBgClass} ${
          isOpen
            ? 'w-72 translate-x-0'
            : '-translate-x-full lg:translate-x-0 lg:w-0 lg:border-r-0 lg:overflow-hidden'
        }`}
      >
        {/* Header with abstract cyberpunk logo */}
        <div className={`p-4 border-b flex items-center justify-between min-w-[288px] ${isSepia ? 'border-[#e2d0ab]' : 'border-white/8'}`}>
          <div className="flex items-center gap-2.5">
            <div 
              title="Notes"
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                isSepia 
                  ? 'bg-[#ebdaba] border-[#b45309]/30 text-[#b45309]' 
                  : 'bg-[#0c1220] border-cyan-500/40 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.18)]'
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" stroke={isSepia ? "#b45309" : "#38bdf8"} strokeWidth="1.8" strokeLinejoin="round" fill={isSepia ? "rgba(180,83,9,0.1)" : "rgba(56,189,248,0.08)"} />
                <path d="M12 2V22M2 8.5L22 15.5M2 15.5L22 8.5" stroke={isSepia ? "#92400e" : "#818cf8"} strokeWidth="1.2" strokeOpacity="0.7" />
                <circle cx="12" cy="12" r="2" fill={isSepia ? "#b45309" : "#22d3ee"} />
              </svg>
            </div>
            <span className={`font-semibold text-sm tracking-tight ${isSepia ? 'text-[#3c2415]' : 'text-slate-100'}`}>Notes</span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 lg:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Save Button (Prominent, Big & Visible in Sidebar) */}
        <div className="p-3 pb-0 min-w-[288px]">
          <button
            type="button"
            onClick={onSave}
            title="Save changes on all pages"
            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md text-white border ${
              isSavedFeedback
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400'
                : hasUnsavedChanges
                ? 'bg-amber-600 hover:bg-amber-500 active:bg-amber-700 border-amber-400'
                : 'bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 border-emerald-500/50'
            }`}
          >
            {isSavedFeedback ? (
              <>
                <Check size={16} className="text-white shrink-0" />
                <span>Saved All {notes.length} Pages!</span>
              </>
            ) : (
              <>
                <Save size={16} className={hasUnsavedChanges ? 'text-white shrink-0' : 'text-emerald-200 shrink-0'} />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>

        {/* New Page Button */}
        <div className="p-3 min-w-[288px]">
          <button
            type="button"
            onClick={onCreateNote}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-white font-medium text-xs rounded-lg transition-colors shadow-xs cursor-pointer ${
              isSepia ? 'bg-[#b45309] hover:bg-[#92400e]' : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            <Plus size={15} />
            <span>Add New Page</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="px-3 pb-2 min-w-[288px]">
          <div className="relative flex items-center">
            <Search size={14} className={`absolute left-2.5 pointer-events-none ${isSepia ? 'text-[#8c6747]' : 'text-slate-500'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages..."
              className={`w-full pl-8 pr-7 py-1.5 border rounded-md text-xs focus:outline-hidden transition-colors ${
                isSepia 
                  ? 'bg-[#e8dabb] border-[#d2bf9c] text-[#3c2415] placeholder-[#8c6747] focus:border-[#b45309]' 
                  : 'bg-[#0e1422] border-white/8 text-slate-200 placeholder-slate-500 focus:border-indigo-500/60'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Sorting Controls */}
        <div className={`px-3 pb-2 flex items-center justify-between gap-1 text-[11px] min-w-[288px] ${isSepia ? 'text-[#7d5d44]' : 'text-slate-400'}`}>
          <span className={`font-mono text-[10px] uppercase tracking-wider ${isSepia ? 'text-[#8c6747]' : 'text-slate-500'}`}>Sort by</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (onToggleSort) {
                  onToggleSort('createdAt');
                } else if (sortBy === 'createdAt') {
                  onSetSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                } else {
                  onSetSortBy('createdAt');
                  onSetSortOrder(dateOrder || 'desc');
                }
              }}
              title={`Sort by creation date (${(dateOrder || (sortBy === 'createdAt' ? sortOrder : 'desc')) === 'desc' ? 'Newest first' : 'Oldest first'})`}
              className={`px-2 py-1 rounded-md text-xs transition-all cursor-pointer flex items-center gap-1.5 border ${
                sortBy === 'createdAt'
                  ? isSepia 
                    ? 'bg-[#b45309]/20 text-[#78350f] border-[#b45309]/40 font-medium' 
                    : 'bg-indigo-600/25 text-indigo-200 border-indigo-500/50 font-medium shadow-xs'
                  : isSepia
                  ? 'bg-[#e8dabb] text-[#6f4e37] border-[#d2bf9c] hover:bg-[#dfcdab]'
                  : 'bg-[#0e1422] text-slate-400 hover:text-slate-200 border-white/6 hover:bg-[#141b2c]'
              }`}
            >
              <Clock size={11} className={sortBy === 'createdAt' ? (isSepia ? 'text-[#b45309]' : 'text-indigo-400') : 'text-slate-500'} />
              <span>Date</span>
              <span className="text-[10px] font-mono font-bold">
                {(dateOrder || (sortBy === 'createdAt' ? sortOrder : 'desc')) === 'desc' ? '↓' : '↑'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onToggleSort) {
                  onToggleSort('title');
                } else if (sortBy === 'title') {
                  onSetSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                } else {
                  onSetSortBy('title');
                  onSetSortOrder(nameOrder || 'asc');
                }
              }}
              title={`Sort by name (${(nameOrder || (sortBy === 'title' ? sortOrder : 'asc')) === 'desc' ? 'Z to A' : 'A to Z'})`}
              className={`px-2 py-1 rounded-md text-xs transition-all cursor-pointer flex items-center gap-1.5 border ${
                sortBy === 'title'
                  ? isSepia
                    ? 'bg-[#b45309]/20 text-[#78350f] border-[#b45309]/40 font-medium'
                    : 'bg-indigo-600/25 text-indigo-200 border-indigo-500/50 font-medium shadow-xs'
                  : isSepia
                  ? 'bg-[#e8dabb] text-[#6f4e37] border-[#d2bf9c] hover:bg-[#dfcdab]'
                  : 'bg-[#0e1422] text-slate-400 hover:text-slate-200 border-white/6 hover:bg-[#141b2c]'
              }`}
            >
              <ArrowDownAZ size={12} className={sortBy === 'title' ? (isSepia ? 'text-[#b45309]' : 'text-indigo-400') : 'text-slate-500'} />
              <span>Name</span>
              <span className="text-[10px] font-mono font-bold">
                {(nameOrder || (sortBy === 'title' ? sortOrder : 'asc')) === 'asc' ? 'A-Z' : 'Z-A'}
              </span>
            </button>
          </div>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-3 py-2 min-w-[288px]">
          {pinnedNotes.length > 0 && (
            <div>
              <div className={`px-2 py-1 text-[11px] font-medium uppercase tracking-wider flex items-center gap-1.5 ${isSepia ? 'text-[#8c6747]' : 'text-slate-500'}`}>
                <Pin size={11} className={isSepia ? 'text-[#b45309]' : 'text-indigo-400'} />
                <span>Pinned ({pinnedNotes.length})</span>
              </div>
              <div className="space-y-1 mt-1">
                {pinnedNotes.map(renderNoteItem)}
              </div>
            </div>
          )}

          <div>
            {pinnedNotes.length > 0 && (
              <div className={`px-2 py-1 text-[11px] font-medium uppercase tracking-wider ${isSepia ? 'text-[#8c6747]' : 'text-slate-500'}`}>
                Pages ({otherNotes.length})
              </div>
            )}
            <div className="space-y-1 mt-1">
              {otherNotes.map(renderNoteItem)}
            </div>
          </div>

          {filteredNotes.length === 0 && (
            <div className="px-4 py-8 text-center">
              <FileText size={24} className={`mx-auto mb-2 ${isSepia ? 'text-[#a18268]' : 'text-slate-600'}`} />
              <p className={`text-xs font-medium ${isSepia ? 'text-[#6f4e37]' : 'text-slate-400'}`}>
                {notes.length === 0 ? 'No pages yet' : 'No notes found'}
              </p>
              {notes.length === 0 && (
                <button
                  type="button"
                  onClick={onCreateNote}
                  className={`mt-3 px-3 py-1.5 text-xs font-medium rounded-lg text-white transition-colors cursor-pointer ${
                    isSepia ? 'bg-[#b45309] hover:bg-[#92400e]' : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  Create First Page
                </button>
              )}
            </div>
          )}
        </div>

        {/* Theme Selector */}
        <div className={`p-2.5 border-t flex items-center justify-between text-xs min-w-[288px] ${isSepia ? 'border-[#e2d0ab] bg-[#eee2cc]' : 'border-white/8 bg-[#090d16]'}`}>
          <span className={`text-[10px] font-mono uppercase tracking-wider ${isSepia ? 'text-[#8c6747]' : 'text-slate-500'}`}>Theme</span>
          <div className={`flex items-center gap-1 p-0.5 rounded-lg border ${isSepia ? 'bg-[#e8dabb] border-[#d2bf9c]' : 'bg-[#0e1422] border-white/8'}`}>
            <button
              type="button"
              onClick={() => onSelectTheme('dark')}
              title="Dark Theme"
              className={`px-2 py-1 rounded text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                theme === 'dark' 
                  ? 'bg-indigo-600 text-white font-semibold shadow-xs' 
                  : isSepia 
                  ? 'text-[#6f4e37] hover:text-[#3c2415]' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon size={11} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme('oled')}
              title="OLED True Black Theme"
              className={`px-2 py-1 rounded text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                theme === 'oled' 
                  ? 'bg-zinc-800 text-white font-semibold shadow-xs' 
                  : isSepia 
                  ? 'text-[#6f4e37] hover:text-[#3c2415]' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye size={11} />
              <span>OLED</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTheme('sepia')}
              title="Warm Sepia Theme"
              className={`px-2 py-1 rounded text-[10px] font-medium transition-all cursor-pointer flex items-center gap-1 ${
                theme === 'sepia' 
                  ? 'bg-[#b45309] text-white font-semibold shadow-xs' 
                  : isSepia 
                  ? 'text-[#6f4e37] hover:text-[#3c2415]' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun size={11} />
              <span>Sepia</span>
            </button>
          </div>
        </div>

        {/* Clean Footer Page Count */}
        <div className={`p-2 px-3 border-t flex items-center justify-between text-xs min-w-[288px] ${isSepia ? 'border-[#e2d0ab] bg-[#f4e4c1] text-[#8c6747]' : 'border-white/8 bg-[#070a11] text-slate-500'}`}>
          <span className="text-[11px] font-mono tabular-nums">
            {notes.length} {notes.length === 1 ? 'page' : 'pages'}
          </span>
        </div>
      </aside>
    </>
  );
};
