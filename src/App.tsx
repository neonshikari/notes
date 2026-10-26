/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Menu, 
  Plus, 
  Trash2, 
  Check, 
  X,
  FileText,
  Save
} from 'lucide-react';
import { NotePage, ViewMode, SortField, SortOrder, ThemeMode } from './types';
import { 
  INITIAL_PAGES, 
  calculateNoteStats, 
  deriveTitleFromContent, 
  renderMarkdownToHtml,
  replaceArrows
} from './utils/markdown';
import { useAutoResizeTextarea } from './hooks/useAutoResizeTextarea';
import { Sidebar } from './components/Sidebar';
import { EditorToolbar } from './components/EditorToolbar';
import { MarkdownPreview } from './components/MarkdownPreview';
import { StatusBar } from './components/StatusBar';
import { getStandaloneHtml } from './utils/standaloneHtml';

const STORAGE_KEY = 'notepad_dark_pages_v2';
const ACTIVE_ID_KEY = 'notepad_dark_active_id_v2';
const SORT_BY_KEY = 'notepad_dark_sort_by_v2';
const SORT_ORDER_KEY = 'notepad_dark_sort_order_v2';
const DATE_ORDER_KEY = 'notepad_date_sort_order_v2';
const NAME_ORDER_KEY = 'notepad_name_sort_order_v2';
const THEME_KEY = 'notepad_theme_v2';

export default function App() {
  // Load notes from localStorage or initial seed
  const [notes, setNotes] = useState<NotePage[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load notes from localStorage', e);
    }
    return INITIAL_PAGES;
  });

  const [activeNoteId, setActiveNoteId] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(ACTIVE_ID_KEY);
      if (stored) return stored;
    } catch {
      // ignore
    }
    return INITIAL_PAGES[0]?.id || '';
  });

  const [sortBy, setSortBy] = useState<SortField>(() => {
    try {
      const stored = localStorage.getItem(SORT_BY_KEY);
      if (stored === 'title' || stored === 'createdAt') return stored as SortField;
    } catch {}
    return 'createdAt';
  });

  const [dateOrder, setDateOrder] = useState<SortOrder>(() => {
    try {
      const stored = localStorage.getItem(DATE_ORDER_KEY);
      if (stored === 'asc' || stored === 'desc') return stored as SortOrder;
    } catch {}
    return 'desc';
  });

  const [nameOrder, setNameOrder] = useState<SortOrder>(() => {
    try {
      const stored = localStorage.getItem(NAME_ORDER_KEY);
      if (stored === 'asc' || stored === 'desc') return stored as SortOrder;
    } catch {}
    return 'asc';
  });

  const [sortOrder, setSortOrder] = useState<SortOrder>(() => {
    try {
      const stored = localStorage.getItem(SORT_ORDER_KEY);
      if (stored === 'asc' || stored === 'desc') return stored as SortOrder;
    } catch {}
    return 'desc';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'dark' || stored === 'oled' || stored === 'sepia') return stored as ThemeMode;
    } catch {}
    return 'dark';
  });

  const handleSetTheme = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch {}
  };

  const handleSetSortBy = useCallback((field: SortField) => {
    setSortBy(field);
    try {
      localStorage.setItem(SORT_BY_KEY, field);
    } catch {}
  }, []);

  const handleSetSortOrder = useCallback((order: SortOrder) => {
    setSortOrder(order);
    try {
      localStorage.setItem(SORT_ORDER_KEY, order);
    } catch {}
  }, []);

  const handleToggleSort = useCallback((field: SortField) => {
    if (field === 'createdAt') {
      if (sortBy === 'createdAt') {
        const nextOrder: SortOrder = dateOrder === 'desc' ? 'asc' : 'desc';
        setDateOrder(nextOrder);
        setSortOrder(nextOrder);
        try {
          localStorage.setItem(DATE_ORDER_KEY, nextOrder);
          localStorage.setItem(SORT_ORDER_KEY, nextOrder);
        } catch {}
      } else {
        setSortBy('createdAt');
        setSortOrder(dateOrder);
        try {
          localStorage.setItem(SORT_BY_KEY, 'createdAt');
          localStorage.setItem(SORT_ORDER_KEY, dateOrder);
        } catch {}
      }
    } else if (field === 'title') {
      if (sortBy === 'title') {
        const nextOrder: SortOrder = nameOrder === 'asc' ? 'desc' : 'asc';
        setNameOrder(nextOrder);
        setSortOrder(nextOrder);
        try {
          localStorage.setItem(NAME_ORDER_KEY, nextOrder);
          localStorage.setItem(SORT_ORDER_KEY, nextOrder);
        } catch {}
      } else {
        setSortBy('title');
        setSortOrder(nameOrder);
        try {
          localStorage.setItem(SORT_BY_KEY, 'title');
          localStorage.setItem(SORT_ORDER_KEY, nameOrder);
        } catch {}
      }
    }
  }, [sortBy, dateOrder, nameOrder]);

  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [isCopied, setIsCopied] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(Date.now());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [isSavedFeedback, setIsSavedFeedback] = useState<boolean>(false);
  const [noteToDelete, setNoteToDelete] = useState<NotePage | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorPaneRef = useRef<HTMLDivElement>(null);
  const previewPaneRef = useRef<HTMLDivElement>(null);
  const isSyncingScrollRef = useRef<'editor' | 'preview' | null>(null);
  const fileHandleRef = useRef<any>(null);

  // Synchronized scrolling between editor and preview panes in split mode
  const handleEditorScroll = useCallback(() => {
    if (viewMode !== 'split') return;
    if (isSyncingScrollRef.current === 'preview') {
      isSyncingScrollRef.current = null;
      return;
    }
    const editor = editorPaneRef.current;
    const preview = previewPaneRef.current;
    if (!editor || !preview) return;

    const editorMax = editor.scrollHeight - editor.clientHeight;
    const previewMax = preview.scrollHeight - preview.clientHeight;

    if (editorMax > 0 && previewMax > 0) {
      const scrollRatio = editor.scrollTop / editorMax;
      isSyncingScrollRef.current = 'editor';
      preview.scrollTop = scrollRatio * previewMax;
    }
  }, [viewMode]);

  const handlePreviewScroll = useCallback(() => {
    if (viewMode !== 'split') return;
    if (isSyncingScrollRef.current === 'editor') {
      isSyncingScrollRef.current = null;
      return;
    }
    const editor = editorPaneRef.current;
    const preview = previewPaneRef.current;
    if (!editor || !preview) return;

    const editorMax = editor.scrollHeight - editor.clientHeight;
    const previewMax = preview.scrollHeight - preview.clientHeight;

    if (editorMax > 0 && previewMax > 0) {
      const scrollRatio = preview.scrollTop / previewMax;
      isSyncingScrollRef.current = 'preview';
      editor.scrollTop = scrollRatio * editorMax;
    }
  }, [viewMode]);

  // Active note lookup
  const activeNote = notes.find((n) => n.id === activeNoteId) || (notes.length > 0 ? notes[0] : null);

  // Auto-resize textarea dynamically as text is added/pasted
  useAutoResizeTextarea(textareaRef, activeNote ? activeNote.content : '', 180);

  // Explicit Manual Save handler: saves directly into storage/file without downloading duplicate html files
  const handleManualSave = useCallback(async () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      if (activeNoteId) {
        localStorage.setItem(ACTIVE_ID_KEY, activeNoteId);
      } else {
        localStorage.removeItem(ACTIVE_ID_KEY);
      }
      localStorage.setItem(SORT_BY_KEY, sortBy);
      localStorage.setItem(SORT_ORDER_KEY, sortOrder);
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }

    setLastSavedAt(Date.now());
    setHasUnsavedChanges(false);

    // Write to existing file handle if available
    if (fileHandleRef.current) {
      try {
        const updatedHtml = getStandaloneHtml(
          notes,
          activeNoteId,
          sortBy,
          sortBy === 'title' ? nameOrder : dateOrder,
          theme,
          dateOrder,
          nameOrder
        );
        const writable = await fileHandleRef.current.createWritable();
        await writable.write(updatedHtml);
        await writable.close();
      } catch (err) {
        console.warn('Could not write to cached fileHandle', err);
        fileHandleRef.current = null;
      }
    }

    setIsSavedFeedback(true);
    setTimeout(() => setIsSavedFeedback(false), 2200);
  }, [notes, activeNoteId, sortBy, sortOrder, dateOrder, nameOrder, theme]);

  // Create new page manually
  const handleCreateNote = useCallback(() => {
    const newId = `note-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const newNote: NotePage = {
      id: newId,
      title: 'Untitled Note',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isPinned: false,
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveNoteId(newId);
    setHasUnsavedChanges(true);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  }, []);

  // Update current active note content
  const handleContentChange = useCallback((newContent: string) => {
    if (!activeNote) return;

    setHasUnsavedChanges(true);
    setIsSavedFeedback(false);

    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== activeNote.id) return note;

        // Auto-update title if current title is default Untitled
        let updatedTitle = note.title;
        if (!note.title || note.title === 'Untitled Note') {
          updatedTitle = deriveTitleFromContent(newContent, 'Untitled Note');
        }

        return {
          ...note,
          title: updatedTitle,
          content: newContent,
          updatedAt: Date.now(),
        };
      })
    );
  }, [activeNote]);

  // Update title explicitly
  const handleTitleChange = (newTitle: string) => {
    if (!activeNote) return;
    setHasUnsavedChanges(true);
    setIsSavedFeedback(false);
    setNotes((prev) =>
      prev.map((note) =>
        note.id === activeNote.id
          ? { ...note, title: newTitle, updatedAt: Date.now() }
          : note
      )
    );
  };

  // Delete note - allows deleting down to 0 pages so page list can be empty
  const handleDeleteNote = (id: string) => {
    setNotes((prev) => {
      const remaining = prev.filter((n) => n.id !== id);
      if (remaining.length === 0) {
        setActiveNoteId('');
        try {
          localStorage.removeItem(ACTIVE_ID_KEY);
        } catch {}
        return [];
      }
      if (activeNoteId === id) {
        setActiveNoteId(remaining[0].id);
        try {
          localStorage.setItem(ACTIVE_ID_KEY, remaining[0].id);
        } catch {}
      }
      return remaining;
    });
    setHasUnsavedChanges(true);
    setIsSavedFeedback(false);
    setNoteToDelete(null);
  };

  // Toggle pin
  const handleTogglePin = (id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n))
    );
  };

  // Helper to execute markdown insertion on textarea
  const executeFormatInsertion = useCallback((prefix: string, suffix: string = '', defaultPlaceholder: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea || !activeNote) return;

    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const currentText = textarea.value ?? activeNote.content ?? '';
    const selection = currentText.substring(start, end);

    const replacement = selection
      ? `${prefix}${selection}${suffix}`
      : `${prefix}${defaultPlaceholder}${suffix}`;

    const newContent =
      currentText.substring(0, start) + replacement + currentText.substring(end);

    handleContentChange(newContent);

    // Keep textarea focused with proper selection
    requestAnimationFrame(() => {
      textarea.focus();
      if (selection) {
        textarea.setSelectionRange(start + prefix.length, end + prefix.length);
      } else {
        textarea.setSelectionRange(
          start + prefix.length,
          start + prefix.length + defaultPlaceholder.length
        );
      }
    });
  }, [activeNote, handleContentChange]);

  // Markdown formatting insertion into textarea
  const handleInsertFormat = useCallback((prefix: string, suffix: string = '', defaultPlaceholder: string = '') => {
    if (viewMode === 'preview') {
      setViewMode('split');
      setTimeout(() => {
        executeFormatInsertion(prefix, suffix, defaultPlaceholder);
      }, 50);
    } else {
      executeFormatInsertion(prefix, suffix, defaultPlaceholder);
    }
  }, [viewMode, executeFormatInsertion]);

  // Robust Copy raw content with fallback
  const handleCopyContent = async () => {
    if (!activeNote) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(activeNote.content);
      } else {
        const ta = document.createElement('textarea');
        ta.value = activeNote.content;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = activeNote.content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Export as Markdown file
  const handleExportMarkdown = () => {
    if (!activeNote) return;
    const blob = new Blob([activeNote.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeNote.title || 'untitled').replace(/[^a-z0-9_-]/gi, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export as standalone single-file HTML app containing all pages
  const handleDownloadStandaloneHtml = useCallback(() => {
    const htmlContent = getStandaloneHtml(
      notes,
      activeNoteId,
      sortBy,
      sortBy === 'title' ? nameOrder : dateOrder,
      theme,
      dateOrder,
      nameOrder
    );
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notepad.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [notes, activeNoteId, sortBy, dateOrder, nameOrder, theme]);

  const stats = calculateNoteStats(activeNote ? activeNote.content : '');

  return (
    <div 
      data-theme={theme}
      className={`flex h-screen w-full overflow-hidden font-sans ${
        theme === 'oled' 
          ? 'bg-black text-slate-100' 
          : theme === 'sepia' 
          ? 'bg-[#fcf6e8] text-[#3c2415]' 
          : 'bg-[#0b0f17] text-slate-100'
      }`}
    >
      {/* Sidebar for multi-page management */}
      <Sidebar
        notes={notes}
        activeNoteId={activeNoteId}
        onSelectNote={setActiveNoteId}
        onCreateNote={handleCreateNote}
        onTogglePin={handleTogglePin}
        onSave={handleManualSave}
        isSavedFeedback={isSavedFeedback}
        hasUnsavedChanges={hasUnsavedChanges}
        sortBy={sortBy}
        sortOrder={sortOrder}
        dateOrder={dateOrder}
        nameOrder={nameOrder}
        onSetSortBy={handleSetSortBy}
        onSetSortOrder={handleSetSortOrder}
        onToggleSort={handleToggleSort}
        theme={theme}
        onSelectTheme={handleSetTheme}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Top Bar Navigation */}
        <header className={`h-14 px-4 border-b flex items-center justify-between gap-4 shrink-0 select-none ${
          theme === 'sepia' 
            ? 'bg-[#f4e4c1] border-[#e2d0ab] text-[#3c2415]' 
            : theme === 'oled' 
            ? 'bg-black border-zinc-800 text-slate-100' 
            : 'bg-[#090d16] border-white/8 text-slate-100'
        }`}>
          {/* Zone 1: Sidebar Toggle & Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              title="Toggle sidebar"
              aria-label="Toggle pages sidebar"
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                theme === 'sepia'
                  ? 'text-[#6f4e37] hover:text-[#3c2415] hover:bg-[#e8dabb] border-[#e2d0ab]'
                  : theme === 'oled'
                  ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border-zinc-800'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-[#151c2d] border-white/5'
              }`}
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-2 truncate">
              <span className={`text-sm font-semibold truncate ${theme === 'sepia' ? 'text-[#3c2415]' : 'text-slate-200'}`}>
                {replaceArrows(activeNote?.title || 'Untitled')}
              </span>
            </div>
          </div>

          {/* Zone 2: Page count */}
          <div className={`hidden md:flex items-center text-xs font-mono ${theme === 'sepia' ? 'text-[#8c6747]' : 'text-slate-500'}`}>
            <span>{notes.length} {notes.length === 1 ? 'page' : 'pages'}</span>
          </div>

          {/* Zone 3: Delete page action */}
          <div className="flex items-center gap-2 shrink-0">
            {activeNote && (
              <button
                type="button"
                onClick={() => setNoteToDelete(activeNote)}
                title="Delete this page"
                aria-label="Delete page"
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 ${
                  theme === 'sepia'
                    ? 'text-[#8c6747] hover:text-rose-700 hover:bg-rose-100/60 border-[#e2d0ab]'
                    : theme === 'oled'
                    ? 'text-zinc-400 hover:text-rose-400 hover:bg-rose-950/40 border-zinc-800'
                    : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 border-white/8'
                }`}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            )}
          </div>
        </header>

        {/* Formatting Toolbar */}
        <EditorToolbar
          onInsertFormat={handleInsertFormat}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          onExportMarkdown={handleExportMarkdown}
          onExportHtml={handleDownloadStandaloneHtml}
          onCopyContent={handleCopyContent}
          isCopied={isCopied}
          theme={theme}
        />

        {/* Workspace Content View */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {activeNote ? (
            <div className="w-full flex flex-col h-full min-h-0">
              {/* Editor / Preview Grid */}
              <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
                {/* Text & Code Editor Pane (Auto-Adjustable size with synchronized scrolling) */}
                {(viewMode === 'edit' || viewMode === 'split') && (
                  <div
                    ref={editorPaneRef}
                    onScroll={handleEditorScroll}
                    className={`flex-1 overflow-y-auto p-6 sm:p-10 pb-8 flex flex-col ${
                      viewMode === 'split' 
                        ? (theme === 'sepia' ? 'border-b md:border-b-0 md:border-r border-[#e2d0ab]' : 'border-b md:border-b-0 md:border-r border-white/8') 
                        : ''
                    }`}
                  >
                    {/* Note Title Input Block */}
                    <div className="pb-4 shrink-0">
                      <input
                        type="text"
                        value={activeNote.title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="Note Title..."
                        className={`w-full bg-transparent text-xl sm:text-2xl font-bold focus:outline-hidden border-b transition-colors py-1 ${
                          theme === 'sepia' 
                            ? 'text-[#3c2415] placeholder-[#8c6747] border-[#e2d0ab]/60 focus:border-[#b45309]' 
                            : 'text-slate-100 placeholder-slate-600 border-white/10 focus:border-indigo-500/50'
                        }`}
                      />
                    </div>

                    <div className="relative flex-1 flex flex-col">
                      <label htmlFor="markdown-editor" className="sr-only">
                        Markdown and code editor content
                      </label>
                      <textarea
                        id="markdown-editor"
                        ref={textareaRef}
                        value={activeNote.content}
                        onChange={(e) => handleContentChange(e.target.value)}
                        placeholder="Type or paste text, markdown, or code blocks here...
(The field will automatically adjust its size as you enter more text)"
                        className={`auto-expand-textarea w-full bg-transparent focus:outline-hidden leading-relaxed text-sm selection:bg-indigo-500/30 shrink-0 min-h-[180px] ${
                          theme === 'sepia' 
                            ? 'text-[#3c2415] placeholder-[#8c6747]' 
                            : 'text-slate-200 placeholder-slate-600'
                        }`}
                        spellCheck={false}
                      />
                    </div>
                  </div>
                )}

                {/* Rendered HTML / Markdown Preview Pane (Synchronized scrolling) */}
                {(viewMode === 'preview' || viewMode === 'split') && (
                  <div
                    ref={previewPaneRef}
                    onScroll={handlePreviewScroll}
                    className={`flex-1 overflow-y-auto ${
                      theme === 'sepia' ? 'bg-[#f8eed7]' : theme === 'oled' ? 'bg-black/90' : 'bg-[#090d16]/50'
                    }`}
                  >
                    <MarkdownPreview
                      content={activeNote.content}
                      title={activeNote.title}
                      onContentChange={handleContentChange}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center ${theme === 'sepia' ? 'text-[#8c6747]' : 'text-slate-500'}`}>
              <FileText size={42} className={`mb-3 ${theme === 'sepia' ? 'text-[#a18268]' : 'text-slate-600'}`} />
              <h2 className={`text-base font-semibold mb-1 ${theme === 'sepia' ? 'text-[#3c2415]' : 'text-slate-200'}`}>
                {notes.length === 0 ? 'No pages' : 'No page selected'}
              </h2>
              <p className="text-xs mb-4 max-w-xs">
                {notes.length === 0 
                  ? 'All pages have been deleted. Click below to start with a fresh new page.' 
                  : 'Select a page from the sidebar or create a new one.'}
              </p>
              <button
                type="button"
                onClick={handleCreateNote}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-500 transition-colors cursor-pointer shadow-xs"
              >
                <Plus size={14} />
                <span>Create New Page</span>
              </button>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <StatusBar
          stats={stats}
          lastSavedAt={lastSavedAt}
          hasUnsavedChanges={hasUnsavedChanges}
          theme={theme}
        />
      </div>

      {/* Delete Confirmation Modal (Iframe-safe, no window.confirm) */}
      {noteToDelete && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setNoteToDelete(null)}
        >
          <div 
            className="bg-[#0e1422] border border-white/10 rounded-xl p-5 max-w-sm w-full shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                <Trash2 size={18} />
              </div>
              <h3 className="font-semibold text-slate-100 text-sm">Delete Page</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you sure you want to delete <span className="text-slate-200 font-medium">"{replaceArrows(noteToDelete.title || 'Untitled')}"</span>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNoteToDelete(null)}
                className="px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteNote(noteToDelete.id)}
                className="px-3.5 py-1.5 text-xs bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-medium rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Delete Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
