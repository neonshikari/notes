import { NotePage, SortField, SortOrder, ThemeMode } from '../types';

const BT1 = String.fromCharCode(96);
const BT3 = String.fromCharCode(96, 96, 96);

// Standalone Single-File Self-Saving HTML (Zero dependencies, offline, clean structured page)
export function getStandaloneHtml(
  currentNotes: NotePage[] = [],
  activeNoteId: string = '',
  sortBy: SortField = 'createdAt',
  sortOrder: SortOrder = 'desc',
  theme: ThemeMode = 'dark',
  dateOrder: SortOrder = 'desc',
  nameOrder: SortOrder = 'asc'
): string {
  const initialActiveNoteId = activeNoteId || (currentNotes[0]?.id || '');
  const initialDateOrder: SortOrder = dateOrder || (sortBy === 'createdAt' ? sortOrder : 'desc');
  const initialNameOrder: SortOrder = nameOrder || (sortBy === 'title' ? sortOrder : 'asc');
  const embeddedPayload = {
    notes: currentNotes,
    activeNoteId: initialActiveNoteId,
    sortBy: sortBy,
    sortOrder: sortBy === 'title' ? initialNameOrder : initialDateOrder,
    dateOrder: initialDateOrder,
    nameOrder: initialNameOrder,
    theme: theme
  };
  const safeInitialData = JSON.stringify(embeddedPayload, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

  return `<!DOCTYPE html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Notes</title>
  <style>
    :root {
      color-scheme: dark;
      --bg-base: #0b0f17;
      --bg-sidebar: #070a11;
      --bg-surface: #0e1422;
      --bg-hover: #151c2d;
      --border: rgba(255, 255, 255, 0.08);
      --accent: #6366f1;
      --text: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --code-bg: #080c14;
    }
    [data-theme="oled"] {
      color-scheme: dark;
      --bg-base: #000000;
      --bg-sidebar: #000000;
      --bg-surface: #0a0a0a;
      --bg-hover: #18181b;
      --border: rgba(255, 255, 255, 0.12);
      --accent: #818cf8;
      --text: #f8fafc;
      --text-muted: #a1a1aa;
      --text-dim: #71717a;
      --code-bg: #040404;
    }
    [data-theme="sepia"] {
      color-scheme: light;
      --bg-base: #fcf6e8;
      --bg-sidebar: #f4e4c1;
      --bg-surface: #e8dabb;
      --bg-hover: #ddccaa;
      --border: rgba(67, 40, 24, 0.15);
      --accent: #b45309;
      --text: #3c2415;
      --text-muted: #6f4e37;
      --text-dim: #8c6747;
      --code-bg: #eddcb9;
    }
    [data-theme="sepia"] input,
    [data-theme="sepia"] textarea {
      background-color: transparent !important;
      color: #3c2415 !important;
    }
    [data-theme="sepia"] input::placeholder,
    [data-theme="sepia"] textarea::placeholder {
      color: #8c6747 !important;
    }
    [data-theme="sepia"] ::selection {
      background-color: rgba(180, 83, 9, 0.25) !important;
      color: #211208 !important;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg-base);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      height: 100vh;
      display: flex;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 9999px; }
    
    #sidebar {
      width: 270px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      z-index: 100;
    }
    #sidebar-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(2px);
      z-index: 998;
    }

    #main {
      flex: 1;
      display: flex;
      flex-direction: column;
      height: 100vh;
      min-width: 0;
    }
    header {
      height: 50px;
      padding: 0 16px;
      background: var(--bg-base);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text);
      transition: all 0.15s;
    }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover { opacity: 0.9; }
    .btn-save { background: var(--bg-surface); border-color: var(--border); color: var(--text-muted); }
    
    #toolbar {
      padding: 6px 12px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      overflow-x: auto;
      white-space: nowrap;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
    }
    #toolbar::-webkit-scrollbar { display: none; }

    .tool-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      padding: 4px 8px;
      font-size: 12px;
      border-radius: 4px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
    }
    .tool-btn:hover { background: var(--bg-hover); color: var(--text); }
    .tool-btn.active { background: var(--accent); color: #fff; font-weight: 600; }
    .tool-sep { width: 1px; height: 14px; background: var(--border); margin: 0 2px; flex-shrink: 0; }

    #workspace { flex: 1; display: flex; overflow: hidden; min-height: 0; }
    #editor-pane {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      padding: 24px 32px 24px;
      min-width: 0;
    }
    #preview-pane {
      flex: 1;
      overflow-y: auto;
      padding: 32px 40px 32px;
      background: var(--bg-base);
      border-left: 1px solid var(--border);
    }

    @media (max-width: 768px) {
      #sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: 280px;
        max-width: 82vw;
        z-index: 999;
        transform: translateX(-100%);
        transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 4px 0 24px rgba(0, 0, 0, 0.5);
      }
      #sidebar.mobile-open {
        transform: translateX(0);
      }
      #sidebar-backdrop.mobile-open {
        display: block;
      }
      #mobile-menu-btn {
        display: inline-flex !important;
        flex-shrink: 0 !important;
      }
      #workspace {
        flex-direction: column !important;
      }
      #editor-pane {
        padding: 16px 16px 20px !important;
      }
      #preview-pane {
        padding: 20px 16px 20px !important;
        border-left: none !important;
        border-top: 1px solid var(--border) !important;
      }
      #title-input {
        font-size: 18px !important;
      }
      #preview-title {
        font-size: 20px !important;
      }
    }
    #title-input {
      flex-shrink: 0;
      background: transparent;
      border: none;
      border-bottom: 1px solid transparent;
      color: var(--text);
      font-size: 20px;
      font-weight: 700;
      outline: none;
      width: 100%;
      padding-bottom: 6px;
      margin-bottom: 14px;
    }
    #title-input:focus { border-bottom-color: var(--accent); }

    #preview-title {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
      color: var(--text);
      word-break: break-word;
    }
    [data-theme="sepia"] #preview-title {
      color: #2a180d;
      border-bottom-color: rgba(67, 40, 24, 0.15);
    }
    
    #content-input {
      flex: 1;
      width: 100%;
      min-height: 0;
      background: transparent;
      border: none;
      outline: none;
      color: var(--text);
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 14.5px;
      line-height: 1.75;
      letter-spacing: -0.01em;
      caret-color: var(--accent);
      resize: none;
      overflow-y: auto;
    }

    footer {
      height: 30px;
      padding: 0 16px;
      background: var(--bg-sidebar);
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      color: var(--text-dim);
      font-family: monospace;
    }

    /* Clean Structured Document Typography & Readability */
    .md {
      max-width: 840px;
      margin: 0 auto;
      line-height: 1.75;
      font-size: 15px;
      color: var(--text);
    }
    .md h1 {
      font-size: 1.95rem;
      font-weight: 700;
      margin: 1.5rem 0 0.85rem;
      border-bottom: 1px solid var(--border);
      padding-bottom: 0.5rem;
      color: var(--text);
    }
    .md h2 {
      font-size: 1.45rem;
      font-weight: 600;
      margin: 1.4rem 0 0.65rem;
      color: var(--text);
    }
    .md h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 1.25rem 0 0.5rem;
      color: var(--text);
    }
    .md h4 {
      font-size: 1.1rem;
      font-weight: 600;
      margin: 1rem 0 0.4rem;
      color: var(--text);
    }
    .md h5 {
      font-size: 1rem;
      font-weight: 600;
      margin: 0.85rem 0 0.35rem;
      color: var(--text-muted);
    }
    .md h6 {
      font-size: 0.88rem;
      font-weight: 600;
      margin: 0.75rem 0 0.3rem;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .md-p {
      margin-bottom: 1.15rem;
      line-height: 1.75;
      color: var(--text);
    }
    .md strong { font-weight: 600; color: var(--text); }
    .md em { font-style: italic; }
    .md del { text-decoration: line-through; color: var(--text-dim); }
    .md a { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
    .md hr.md-hr { border: none; border-top: 1px solid var(--border); margin: 1.75rem 0; }
    
    .md-list {
      padding-left: 1.6rem;
      margin-bottom: 1.15rem;
      list-style-type: disc;
    }
    .md-ol {
      list-style-type: decimal;
    }
    .md-list li {
      margin-bottom: 0.35rem;
      line-height: 1.65;
    }

    /* Checklists */
    .task-list {
      list-style-type: none;
      padding-left: 0;
      margin-bottom: 1.15rem;
    }
    .task-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 0.4rem;
      line-height: 1.6;
    }
    .task-item input[type="checkbox"] {
      margin-top: 4px;
      accent-color: var(--accent);
      cursor: pointer;
    }
    .task-item.checked {
      color: var(--text-dim);
      text-decoration: line-through;
    }

    /* Blockquotes */
    .md-quote {
      border-left: 3px solid var(--accent);
      padding: 0.6rem 1.1rem;
      margin: 1.25rem 0;
      background: rgba(99, 102, 241, 0.05);
      border-radius: 0 6px 6px 0;
      color: var(--text-muted);
      font-style: italic;
    }

    /* Code blocks with copy button */
    .code-wrapper {
      background: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      margin: 1.25rem 0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }
    .code-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 12px;
      background: rgba(255, 255, 255, 0.03);
      border-bottom: 1px solid var(--border);
      font-size: 11px;
      font-family: monospace;
      color: var(--text-dim);
    }
    .code-badge {
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
    }
    .copy-btn {
      padding: 2px 8px;
      font-size: 11px;
      font-family: monospace;
      color: var(--text-muted);
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--border);
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .copy-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.12); }
    .code-wrapper pre {
      padding: 14px 16px;
      overflow-x: auto;
      margin: 0;
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13.5px;
      line-height: 1.7;
    }

    /* Clean Tables */
    .table-wrap {
      overflow-x: auto;
      margin: 1.35rem 0;
    }
    .md-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
      border: 1px solid var(--border);
      border-radius: 6px;
      overflow: hidden;
    }
    .md-table th {
      background: var(--bg-surface);
      color: var(--text);
      font-weight: 600;
      padding: 8px 12px;
      border: 1px solid var(--border);
      font-size: 0.825rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .md-table td {
      padding: 8px 12px;
      border: 1px solid var(--border);
      color: var(--text);
    }
    .md-table tr:nth-child(even) {
      background: rgba(255, 255, 255, 0.02);
    }

    /* Inline code */
    .md code:not(pre code) {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.88em;
      background: rgba(99, 102, 241, 0.12);
      color: #38bdf8;
      padding: 0.15em 0.4em;
      border-radius: 4px;
      border: 1px solid rgba(99, 102, 241, 0.2);
    }
    [data-theme="sepia"] .md code:not(pre code) {
      background: rgba(180, 83, 9, 0.12);
      color: #92400e;
      border-color: rgba(180, 83, 9, 0.25);
    }

    .note-item {
      padding: 8px 10px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--text-muted);
      margin-bottom: 2px;
      transition: background 0.15s, color 0.15s;
    }
    .note-item:hover { background: var(--bg-hover); color: var(--text); }
    .note-item.active { background: var(--bg-surface); color: var(--text); border: 1px solid var(--border); }
    [data-theme="sepia"] .note-item.active { background: #e2d2b4; border-color: #cbb793; color: #3c2415; }
    [data-theme="oled"] .note-item.active { background: #18181b; border-color: rgba(255,255,255,0.15); color: #fff; }
  </style>
</head>
<body>
  <script id="embedded-notes-data" type="application/json">
${safeInitialData}
  </script>

  <aside id="sidebar">
    <div style="padding: 12px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; letter-spacing: -0.01em;">
        <span style="font-size: 16px;">📝</span>
        <span>Notes</span>
      </div>
      <button class="btn btn-primary" onclick="createNote()" title="Add new page" style="padding: 4px 8px; font-size: 11px;">+ New</button>
    </div>

    <!-- Save Button & File Status -->
    <div style="padding: 8px 10px 0;">
      <button id="save-btn" class="btn btn-save" onclick="saveNote()" title="Save all changes directly inside this HTML file (Ctrl+S / Cmd+S)" style="width: 100%; justify-content: center; font-weight: 600; padding: 7px 10px;">
        <span>💾 Save All Changes</span>
      </button>
      <div style="display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: var(--text-dim); padding: 4px 2px 0;">
        <span id="file-link-status" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 165px;" title="Target file on disk">📄 notepad.html</span>
        <div style="display: flex; gap: 3px; align-items: center;">
          <button class="tool-btn" onclick="linkOrOpenFile()" title="Link directly to a file on disk for 1-click in-place saves" style="padding: 2px 5px; font-size: 10px; border-radius: 4px;">🔗 Link</button>
          <button class="tool-btn" onclick="openSaveGuideModal()" title="In-place save guide for Chrome, Edge, and Firefox" style="padding: 2px 5px; font-size: 10px; border-radius: 4px; color: var(--text-dim);">?</button>
        </div>
      </div>
    </div>
    <input type="file" id="file-loader-input" accept=".html,.htm" style="display: none;" onchange="handleFileInput(event)">

    <div style="padding: 8px 10px;">
      <input type="text" id="search" placeholder="Search pages..." oninput="renderNotes()" style="width: 100%; padding: 6px 10px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: 6px; color: var(--text); font-size: 12px; outline: none;">
    </div>
    <div style="padding: 0 10px 6px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--text-dim);">
      <span style="font-family: monospace; font-size: 10px; text-transform: uppercase;">Sort</span>
      <div style="display: flex; gap: 4px;">
        <button id="sort-date-btn" class="tool-btn" onclick="setSort('createdAt')" title="Sort by creation date (${initialDateOrder === 'desc' ? 'Newest first' : 'Oldest first'})" style="padding: 2px 6px; font-size: 11px;">
          Date <span id="sort-date-dir">${initialDateOrder === 'desc' ? '↓' : '↑'}</span>
        </button>
        <button id="sort-name-btn" class="tool-btn" onclick="setSort('title')" title="Sort by name (${initialNameOrder === 'asc' ? 'A to Z' : 'Z to A'})" style="padding: 2px 6px; font-size: 11px;">
          Name <span id="sort-name-dir">${initialNameOrder === 'asc' ? 'A-Z' : 'Z-A'}</span>
        </button>
      </div>
    </div>
    <div id="notes-list" style="flex: 1; overflow-y: auto; padding: 4px 8px;"></div>
    
    <!-- Theme Toggle Bar -->
    <div style="padding: 6px 8px 8px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 11px;">
      <span style="color: var(--text-dim); font-size: 10px; text-transform: uppercase; font-family: monospace;">Theme</span>
      <div style="display: flex; gap: 3px;">
        <button id="theme-dark-btn" class="tool-btn" onclick="setTheme('dark')" title="Dark Theme" style="padding: 2px 6px; font-size: 10px; border: 1px solid var(--border); border-radius: 4px;">Dark</button>
        <button id="theme-oled-btn" class="tool-btn" onclick="setTheme('oled')" title="True Black OLED" style="padding: 2px 6px; font-size: 10px; border: 1px solid var(--border); border-radius: 4px;">OLED</button>
        <button id="theme-sepia-btn" class="tool-btn" onclick="setTheme('sepia')" title="Warm Sepia Paper" style="padding: 2px 6px; font-size: 10px; border: 1px solid var(--border); border-radius: 4px;">Sepia</button>
      </div>
    </div>

    <div style="padding: 6px 12px; border-top: 1px solid var(--border); font-size: 11px; color: var(--text-dim); display: flex; justify-content: space-between;">
      <span id="page-count">0 pages</span>
    </div>
  </aside>

  <!-- In-Place Save Guide Modal (All Browsers: Chrome, Edge, Firefox) -->
  <div id="save-guide-modal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.75); backdrop-filter: blur(4px); z-index: 9999; align-items: center; justify-content: center; padding: 16px;">
    <div style="background: #0f172a; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 22px; max-width: 480px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5);">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; color: var(--text);">
          <span style="font-size: 18px;">💾</span>
          <span>In-Place Saving in All Browsers</span>
        </div>
        <button onclick="closeSaveGuideModal()" style="background: transparent; border: none; color: var(--text-dim); font-size: 18px; cursor: pointer;">✕</button>
      </div>

      <div style="font-size: 12.5px; line-height: 1.55; color: #cbd5e1;">
        <div style="margin-bottom: 12px; padding: 10px 12px; background: rgba(99, 102, 241, 0.08); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 8px;">
          <b style="color: #818cf8;">🚀 Chrome &amp; Microsoft Edge (1-Click Direct In-Place)</b>
          <p style="margin: 4px 0 0; color: #94a3b8; font-size: 12px;">
            Supports native File System Access. Click <b>"Save All Changes"</b> or <b>"🔗 Link"</b> once to select this file on disk. All future saves overwrite directly in place on your hard drive with <b>zero duplicate downloads</b>.
          </p>
        </div>

        <div style="margin-bottom: 14px; padding: 10px 12px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 8px;">
          <b style="color: #fbbf24;">🦊 Mozilla Firefox (Overwrite In-Place)</b>
          <p style="margin: 4px 0 6px; color: #94a3b8; font-size: 12px;">
            To overwrite directly without creating numbered copies like <code>(1).html</code>:
          </p>
          <ol style="margin: 0 0 0 16px; padding: 0; font-size: 11.5px; color: #94a3b8; line-height: 1.6;">
            <li>Go to Firefox <b>Settings</b> ➔ <b>General</b> ➔ <b>Downloads</b>.</li>
            <li>Select <b>"Always ask you where to save files"</b>.</li>
            <li>When saving, click your existing file to <b>replace/overwrite</b> it.</li>
          </ol>
        </div>
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px;">
        <button class="btn" onclick="try { localStorage.setItem('notepad_ff_notice_dismissed', '1'); } catch(e){}; closeSaveGuideModal();" style="background: var(--accent); color: #fff; border: none; padding: 6px 16px; font-size: 12px; font-weight: 600; border-radius: 6px; cursor: pointer;">Got it</button>
      </div>
    </div>
  </div>

  <!-- Delete Warning Confirmation Modal -->
  <div id="delete-modal-overlay" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.75); backdrop-filter: blur(4px); z-index: 9999; align-items: center; justify-content: center; padding: 16px;">
    <div style="background: #0f172a; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 20px; max-width: 360px; width: 100%; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.5);">
      <div style="display: flex; align-items: center; gap: 10px; color: #f43f5e; font-weight: 600; font-size: 15px; margin-bottom: 8px;">
        <span style="font-size: 18px;">🗑️</span>
        <span>Delete Page</span>
      </div>
      <p style="font-size: 13px; color: #94a3b8; line-height: 1.5; margin-bottom: 18px;" id="delete-modal-msg">Are you sure you want to delete this page? This action cannot be undone.</p>
      <div style="display: flex; justify-content: flex-end; gap: 8px;">
        <button class="btn" onclick="closeDeleteModal()" style="border: 1px solid var(--border); color: #cbd5e1; padding: 6px 12px; font-size: 12px; border-radius: 6px; cursor: pointer;">Cancel</button>
        <button class="btn" onclick="confirmDeleteExecute()" style="background: #e11d48; color: #fff; border: 1px solid #f43f5e; padding: 6px 14px; font-size: 12px; font-weight: 600; border-radius: 6px; cursor: pointer;">Delete Page</button>
      </div>
    </div>
  </div>

  <div id="sidebar-backdrop" onclick="closeMobileSidebar()"></div>

  <main id="main">
    <header>
      <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
        <button id="mobile-menu-btn" class="btn" onclick="toggleMobileSidebar()" title="Toggle pages sidebar" style="display: none; padding: 4px 8px; border: 1px solid var(--border); font-size: 15px; border-radius: 6px;">
          ☰
        </button>
        <div style="font-size: 13px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;" id="header-title">Untitled</div>
      </div>
      <div style="display: flex; gap: 6px; align-items: center;">
        <button id="del-btn" class="btn" onclick="deleteActiveNotePrompt()" title="Delete page" style="border: 1px solid var(--border); color: #f43f5e; padding: 5px 10px; font-size: 11px;">Delete</button>
      </div>
    </header>

    <div id="toolbar">
      <div style="display: flex; align-items: center; gap: 2px; flex-wrap: wrap;">
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('bold')" title="Bold"><b>B</b></button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('italic')" title="Italic"><i>I</i></button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('strike')" title="Strikethrough"><s>S</s></button>
        <div class="tool-sep"></div>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('h1')" title="Heading 1">H1</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('h2')" title="Heading 2">H2</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('h3')" title="Heading 3">H3</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('h4')" title="Heading 4">H4</button>
        <div class="tool-sep"></div>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('code')" title="Inline Code">&lt;&gt;</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('code-block')" title="Code Block">Code</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('bullet')" title="Bullet List">• List</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('numbered')" title="Numbered List">1. List</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('task')" title="Checklist">☑ Task</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('quote')" title="Blockquote">Quote</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('table')" title="Table">Table</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('link')" title="Link">Link</button>
        <button class="tool-btn" onmousedown="event.preventDefault()" onclick="insertFmt('hr')" title="Horizontal Rule">—</button>
      </div>
      <div style="display: flex; gap: 4px; align-items: center; flex-wrap: wrap;">
        <button class="tool-btn" id="copy-btn" onclick="copyNoteText()" title="Copy Markdown">Copy</button>
        <button class="tool-btn" onclick="downloadMd()" title="Export .md">.MD</button>
        <div style="display: flex; background: var(--bg-surface); border: 1px solid var(--border); border-radius: 4px; padding: 1px;">
          <button id="vbtn-write" class="tool-btn" onclick="setView('write')">Write</button>
          <button id="vbtn-split" class="tool-btn active" onclick="setView('split')">Split</button>
          <button id="vbtn-preview" class="tool-btn" onclick="setView('preview')">Preview</button>
        </div>
      </div>
    </div>

    <div id="workspace">
      <div id="editor-pane">
        <input type="text" id="title-input" placeholder="Note Title..." oninput="onTitle()">
        <textarea id="content-input" placeholder="Write or paste markdown / code here..." oninput="onContent()" onkeydown="onKey(event)" onscroll="syncScroll('editor')"></textarea>
      </div>
      <div id="preview-pane" onscroll="syncScroll('preview')">
        <div id="preview-title"></div>
        <div id="preview-body" class="md"></div>
      </div>
    </div>

    <footer>
      <div style="display: flex; gap: 8px;">
        <span id="save-status" style="color: #34d399;">Saved in file</span>
      </div>
      <span id="stat-lines">0 lines</span>
    </footer>
  </main>

  <script>
    const KEY = 'notepad_local_v2';
    const IDB_NAME = 'notepad_fs_db_v2';
    const IDB_STORE = 'handles';
    let fileHandle = null;
    let currentFilename = 'notepad.html';

    function storageGet(key, fallback = null) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (error) {
        return fallback;
      }
    }
    try {
      const locPath = window.location.pathname;
      if (locPath) {
        const seg = locPath.split('/').pop();
        if (seg && (seg.endsWith('.html') || seg.endsWith('.htm'))) {
          currentFilename = decodeURIComponent(seg);
        }
      }
    } catch (e) {}

    let notes = [];
    let activeId = '';
    let sortBy = storageGet('notepad_dark_sort_by_v2', 'createdAt');
    if (sortBy !== 'createdAt' && sortBy !== 'title') sortBy = 'createdAt';
    let dateOrder = storageGet('notepad_date_sort_order_v2', sortBy === 'createdAt' ? storageGet('notepad_dark_sort_order_v2', 'desc') : 'desc');
    if (dateOrder !== 'asc' && dateOrder !== 'desc') dateOrder = 'desc';
    let nameOrder = storageGet('notepad_name_sort_order_v2', sortBy === 'title' ? storageGet('notepad_dark_sort_order_v2', 'asc') : 'asc');
    if (nameOrder !== 'asc' && nameOrder !== 'desc') nameOrder = 'asc';
    let sortOrder = sortBy === 'title' ? nameOrder : dateOrder;
    let theme = storageGet('notepad_theme_v2', 'dark');
    if (!['dark', 'oled', 'sepia'].includes(theme)) theme = 'dark';

    function openIdb() {
      return new Promise(resolve => {
        if (!('indexedDB' in window)) return resolve(null);
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = () => {
            try { req.result.createObjectStore(IDB_STORE); } catch (e) {}
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    }

    async function getStoredHandle() {
      try {
        const db = await openIdb();
        if (!db) return null;
        return new Promise(resolve => {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const req = store.get('file_handle');
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch (e) {
        return null;
      }
    }

    async function storeHandleInDb(handle) {
      try {
        const db = await openIdb();
        if (!db || !handle) return;
        return new Promise(resolve => {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          store.put(handle, 'file_handle');
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch (e) {}
    }

    async function clearStoredHandleInDb() {
      try {
        const db = await openIdb();
        if (!db) return;
        return new Promise(resolve => {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          store.delete('file_handle');
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        });
      } catch (e) {}
    }

    async function verifyHandlePermission(handle) {
      if (!handle) return false;
      try {
        const opts = { mode: 'readwrite' };
        if ((await handle.queryPermission(opts)) === 'granted') {
          return true;
        }
        if ((await handle.requestPermission(opts)) === 'granted') {
          return true;
        }
      } catch (e) {
        console.warn('verifyHandlePermission error', e);
      }
      return false;
    }

    function escapeHtmlText(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function isSafeMarkdownUrl(value, isImage = false) {
      const url = String(value ?? '').trim();
      const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
      if (!scheme) return true; // Relative, fragment, and protocol-relative URLs.
      const protocol = scheme[1].toLowerCase();
      return isImage
        ? protocol === 'http' || protocol === 'https'
        : ['http', 'https', 'mailto', 'tel'].includes(protocol);
    }

    function replaceArrows(text) {
      if (!text) return '';
      const str = String(text);
      if (!/[\\\\&<\\-=]/.test(str)) return str;
      let out = str;
      if (out.includes('\\\\')) {
        out = out
          .replace(/\\$\\s*\\\\rightarrow\\s*\\$/g, '→')
          .replace(/\\$\\s*\\\\to\\s*\\$/g, '→')
          .replace(/\\\\rightarrow\\b/g, '→')
          .replace(/\\\\to\\b/g, '→')
          .replace(/\\$\\s*\\\\leftarrow\\s*\\$/g, '←')
          .replace(/\\\\leftarrow\\b/g, '←')
          .replace(/\\$\\s*\\\\leftrightarrow\\s*\\$/g, '↔')
          .replace(/\\\\leftrightarrow\\b/g, '↔')
          .replace(/\\$\\s*\\\\Rightarrow\\s*\\$/g, '⇒')
          .replace(/\\\\Rightarrow\\b/g, '⇒')
          .replace(/\\$\\s*\\\\Leftarrow\\s*\\$/g, '⇐')
          .replace(/\\\\Leftarrow\\b/g, '⇐')
          .replace(/\\$\\s*\\\\Leftrightarrow\\s*\\$/g, '⇔')
          .replace(/\\\\Leftrightarrow\\b/g, '⇔')
          .replace(/\\$\\s*\\\\uparrow\\s*\\$/g, '↑')
          .replace(/\\\\uparrow\\b/g, '↑')
          .replace(/\\$\\s*\\\\downarrow\\s*\\$/g, '↓')
          .replace(/\\\\downarrow\\b/g, '↓');
      }
      if (out.includes('&')) {
        out = out
          .replace(/&amp;(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
          .replace(/&amp;(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔')
          .replace(/&(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
          .replace(/&(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔');
      }
      if (out.includes('-') || out.includes('=') || out.includes('&lt;') || out.includes('&gt;')) {
        out = out
          .replace(/<-->|<->|&lt;--&gt;|&lt;-&gt;/g, '↔')
          .replace(/<==>|<=>|&lt;==&gt;|&lt;=&gt;/g, '⇔')
          .replace(/-->|--&gt;/g, '→')
          .replace(/==>|==&gt;/g, '⇒')
          .replace(/<--|&lt;--/g, '←')
          .replace(/(^|\\s)(?:->|-&gt;)(\\s|$)/g, '$1→$2')
          .replace(/(^|\\s)(?:<-|&lt;-)(\\s|$)/g, '$1←$2')
          .replace(/(^|\\s)(?:=>|=&gt;)(\\s|$)/g, '$1⇒$2');
      }
      return out;
    }

    const PREVIEW_CHUNK_CHARS = 80000;
    let previewRenderLimit = PREVIEW_CHUNK_CHARS;
    let previewDebounceTimer = null;
    let previewStale = false;

    function countLinesFast(str) {
      if (!str) return 0;
      let lines = 1;
      for (let i = 0; i < str.length; i++) {
        if (str.charCodeAt(i) === 10) lines++;
      }
      return lines;
    }

    function sliceMarkdownForPreview(text, maxChars) {
      const totalChars = text ? text.length : 0;
      if (!text || totalChars <= maxChars) {
        return { text: text || '', isTruncated: false, shownChars: totalChars, totalChars };
      }
      let cut = text.lastIndexOf('\\n', maxChars);
      if (cut < maxChars * 0.5) cut = maxChars;
      let sliced = text.slice(0, cut);
      const fenceRegex = new RegExp('^[ \\\\t]*' + '${BT3}', 'gm');
      const fences = sliced.match(fenceRegex);
      if (fences && fences.length % 2 === 1) {
        sliced += '\\n' + '${BT3}';
      }
      return { text: sliced, isTruncated: true, shownChars: cut, totalChars };
    }

    function buildPreviewHtml(content) {
      const slice = sliceMarkdownForPreview(content, previewRenderLimit);
      let html = parseMarkdownToStructuredHtml(slice.text);
      if (slice.isTruncated) {
        const shownKb = Math.max(1, Math.round(slice.shownChars / 1024));
        const totalKb = Math.max(1, Math.round(slice.totalChars / 1024));
        html +=
          '<div data-testid="large-doc-banner" style="margin-top:24px;padding:14px 16px;border-radius:8px;border:1px solid rgba(99,102,241,0.35);background:rgba(99,102,241,0.08);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
            '<div style="font-size:12px;line-height:1.5;color:var(--text-muted);">' +
              '<div style="font-weight:600;color:var(--text);">Large document (' + totalKb.toLocaleString() + ' KB) — showing first ' + shownKb.toLocaleString() + ' KB in preview</div>' +
              '<div style="opacity:0.8;">All text in the editor and saved file is preserved intact.</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-shrink:0;">' +
              '<button type="button" data-action="load-more-preview" style="background:var(--accent);color:#fff;border:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">Load next 80 KB</button>' +
              '<button type="button" data-action="render-all-preview" style="background:transparent;color:var(--text);border:1px solid var(--border);padding:6px 12px;border-radius:6px;font-size:12px;font-weight:500;cursor:pointer;">Render all</button>' +
            '</div>' +
          '</div>';
      }
      return html;
    }

    function updateFileIndicator(name, isLinked) {
      const el = document.getElementById('file-link-status');
      if (!el) return;
      const displayName = name || currentFilename || 'notepad.html';
      if (isLinked) {
        el.innerHTML = '<span style="color: #34d399; font-weight: 500;">🔗 In-place: ' + escapeHtmlText(displayName) + '</span>';
        el.title = 'In-place direct save active for ' + displayName + '. Saves write directly to this file.';
      } else {
        el.innerHTML = '<span style="color: var(--text-dim);">📄 ' + escapeHtmlText(displayName) + '</span>';
        el.title = 'Target file. Click Link to bind directly for 1-click in-place saves.';
      }
    }

    async function initFileHandle() {
      if ('showSaveFilePicker' in window) {
        const stored = await getStoredHandle();
        if (stored) {
          fileHandle = stored;
          updateFileIndicator(fileHandle.name, true);
        } else {
          updateFileIndicator(currentFilename || 'notepad.html', false);
        }
      } else {
        updateFileIndicator(currentFilename || 'notepad.html', false);
      }
    }

    function toggleMobileSidebar() {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      if (sb) sb.classList.toggle('mobile-open');
      if (bd) bd.classList.toggle('mobile-open');
    }

    function closeMobileSidebar() {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebar-backdrop');
      if (sb) sb.classList.remove('mobile-open');
      if (bd) bd.classList.remove('mobile-open');
    }

    function openSaveGuideModal() {
      const modal = document.getElementById('save-guide-modal');
      if (modal) modal.style.display = 'flex';
    }

    function closeSaveGuideModal() {
      const modal = document.getElementById('save-guide-modal');
      if (modal) modal.style.display = 'none';
    }

    function showFirefoxNoticeIfNeeded() {
      const isFirefox = /firefox/i.test(navigator.userAgent);
      if (!isFirefox) return;
      if (storageGet('notepad_ff_notice_dismissed', '0') === '1') return;
      openSaveGuideModal();
    }

    function setTheme(t) {
      if (!['dark', 'oled', 'sepia'].includes(t)) return;
      theme = t;
      try {
        localStorage.setItem('notepad_theme_v2', theme);
      } catch (e) {}
      document.documentElement.setAttribute('data-theme', theme);
      updateThemeUI();
    }

    function updateThemeUI() {
      const darkBtn = document.getElementById('theme-dark-btn');
      const oledBtn = document.getElementById('theme-oled-btn');
      const sepiaBtn = document.getElementById('theme-sepia-btn');
      if (darkBtn) darkBtn.className = 'tool-btn' + (theme === 'dark' ? ' active' : '');
      if (oledBtn) oledBtn.className = 'tool-btn' + (theme === 'oled' ? ' active' : '');
      if (sepiaBtn) sepiaBtn.className = 'tool-btn' + (theme === 'sepia' ? ' active' : '');
    }

    // Load initial notes directly from embedded script inside this HTML file
    try {
      const embeddedScript = document.getElementById('embedded-notes-data');
      if (embeddedScript && embeddedScript.textContent.trim()) {
        const parsed = JSON.parse(embeddedScript.textContent);
        if (parsed) {
          if (Array.isArray(parsed.notes)) {
            notes = normalizeNotes(parsed.notes);
            if (parsed.activeNoteId) activeId = parsed.activeNoteId;
            if (parsed.sortBy === 'createdAt' || parsed.sortBy === 'title') sortBy = parsed.sortBy;
            if (parsed.dateOrder === 'asc' || parsed.dateOrder === 'desc') dateOrder = parsed.dateOrder;
            if (parsed.nameOrder === 'asc' || parsed.nameOrder === 'desc') nameOrder = parsed.nameOrder;
            if ((parsed.sortOrder === 'asc' || parsed.sortOrder === 'desc') && !parsed.dateOrder && !parsed.nameOrder) {
              if (sortBy === 'title') nameOrder = parsed.sortOrder;
              else dateOrder = parsed.sortOrder;
            }
            sortOrder = sortBy === 'title' ? nameOrder : dateOrder;
            if (['dark', 'oled', 'sepia'].includes(parsed.theme)) theme = parsed.theme;
          } else if (Array.isArray(parsed)) {
            notes = normalizeNotes(parsed);
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse embedded notes', e);
    }

    // Fallback to localStorage if no embedded data
    if (!notes.length) {
      try {
        const storedStr = localStorage.getItem(KEY);
        if (storedStr !== null) {
          const stored = JSON.parse(storedStr);
          if (Array.isArray(stored)) {
            notes = normalizeNotes(stored);
          }
        }
      } catch (e) {}
    }

    if (notes.length > 0) {
      if (!activeId || !notes.some(n => n.id === activeId)) {
        activeId = notes[0].id;
      }
    } else {
      activeId = '';
    }

    document.documentElement.setAttribute('data-theme', theme);

    function normalizeNotes(items) {
      if (!Array.isArray(items)) return [];
      const usedIds = new Set();
      return items.filter(item => item && typeof item === 'object').map((item, index) => {
        const now = Date.now();
        let id = String(item.id ?? '').trim();
        if (!id || usedIds.has(id)) id = 'note-' + now + '-' + index;
        while (usedIds.has(id)) id = 'note-' + now + '-' + index + '-' + usedIds.size;
        usedIds.add(id);
        return {
          id,
          title: String(item.title ?? 'Untitled'),
          content: String(item.content ?? ''),
          createdAt: Number(item.createdAt) || Number(item.updatedAt) || now,
          updatedAt: Number(item.updatedAt) || Number(item.createdAt) || now,
          isPinned: Boolean(item.isPinned)
        };
      });
    }

    function getActive() {
      if (!notes || notes.length === 0) return null;
      return notes.find(n => n.id === activeId) || notes[0];
    }

    // Complete, structured Markdown-to-HTML parser (H1-H6, tables, code blocks, lists, links)
    function parseMarkdownToStructuredHtml(text) {
      function escapeHtmlText(value) {
        return String(value ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function isSafeMarkdownUrl(value, isImage = false) {
        const url = String(value ?? '').trim();
        const scheme = url.match(/^([a-z][a-z0-9+.-]*):/i);
        if (!scheme) return true; // Relative, fragment, and protocol-relative URLs.
        const protocol = scheme[1].toLowerCase();
        return isImage
          ? protocol === 'http' || protocol === 'https'
          : ['http', 'https', 'mailto', 'tel'].includes(protocol);
      }

      function replaceArrows(t) {
        if (!t) return '';
        const str = String(t);
        if (!/[\\\\&<\\-=]/.test(str)) return str;
        let out = str;
        if (out.includes('\\\\')) {
          out = out
            .replace(/\\$\\s*\\\\rightarrow\\s*\\$/g, '→')
            .replace(/\\$\\s*\\\\to\\s*\\$/g, '→')
            .replace(/\\\\rightarrow\\b/g, '→')
            .replace(/\\\\to\\b/g, '→')
            .replace(/\\$\\s*\\\\leftarrow\\s*\\$/g, '←')
            .replace(/\\\\leftarrow\\b/g, '←')
            .replace(/\\$\\s*\\\\leftrightarrow\\s*\\$/g, '↔')
            .replace(/\\\\leftrightarrow\\b/g, '↔')
            .replace(/\\$\\s*\\\\Rightarrow\\s*\\$/g, '⇒')
            .replace(/\\\\Rightarrow\\b/g, '⇒')
            .replace(/\\$\\s*\\\\Leftarrow\\s*\\$/g, '⇐')
            .replace(/\\\\Leftarrow\\b/g, '⇐')
            .replace(/\\$\\s*\\\\Leftrightarrow\\s*\\$/g, '⇔')
            .replace(/\\\\Leftrightarrow\\b/g, '⇔')
            .replace(/\\$\\s*\\\\uparrow\\s*\\$/g, '↑')
            .replace(/\\\\uparrow\\b/g, '↑')
            .replace(/\\$\\s*\\\\downarrow\\s*\\$/g, '↓')
            .replace(/\\\\downarrow\\b/g, '↓');
        }
        if (out.includes('&')) {
          out = out
            .replace(/&amp;(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
            .replace(/&amp;(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔')
            .replace(/&(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
            .replace(/&(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔');
        }
        if (out.includes('-') || out.includes('=') || out.includes('&lt;') || out.includes('&gt;')) {
          out = out
            .replace(/<-->|<->|&lt;--&gt;|&lt;-&gt;/g, '↔')
            .replace(/<==>|<=>|&lt;==&gt;|&lt;=&gt;/g, '⇔')
            .replace(/-->|--&gt;/g, '→')
            .replace(/==>|==&gt;/g, '⇒')
            .replace(/<--|&lt;--/g, '←')
            .replace(/(^|\\s)(?:->|-&gt;)(\\s|$)/g, '$1→$2')
            .replace(/(^|\\s)(?:<-|&lt;-)(\\s|$)/g, '$1←$2')
            .replace(/(^|\\s)(?:=>|=&gt;)(\\s|$)/g, '$1⇒$2');
        }
        return out;
      }

      if (!text || !text.trim()) {
        return '<div style="text-align:center;padding:48px 16px;color:var(--text-dim);"><p style="font-size:14px;font-weight:500;">Empty document</p><span style="font-size:12px;opacity:0.7;">Type or paste text to see clean structured preview</span></div>';
      }

      // 1. Normalize line endings
      let src = text.replace(/\\r\\n/g, '\\n').replace(/\\r/g, '\\n');

      // Helper: Syntax colorize code letters (VS Code / GitHub Dark palette)
      function highlightCodeLetters(rawCode) {
        let esc = rawCode
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');

        // Skip expensive regex syntax highlighting on very large or minified code blocks
        if (rawCode.length > 25000) {
          return esc;
        }
        let curLineLen = 0;
        for (let k = 0; k < rawCode.length; k++) {
          if (rawCode.charCodeAt(k) === 10) {
            curLineLen = 0;
          } else {
            curLineLen++;
            if (curLineLen > 4000) return esc;
          }
        }

        const tokens = [];
        function saveToken(html) {
          const id = '«TOK' + tokens.length + '»';
          tokens.push(html);
          return id;
        }

        // Comments: // ... or /* ... */ or # ...
        esc = esc.replace(/(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*|#[^\\n]*)/g, (m) => {
          return saveToken('<span style="color:#8b949e;font-style:italic;">' + m + '</span>');
        });

        // Strings (line-bounded to prevent catastrophic backtracking on unclosed quotes)
        esc = esc.replace(/("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\\x60(?:\\\\.|[^\\x60\\\\\\n])*\\x60)/g, (m) => {
          return saveToken('<span style="color:#7ee787;">' + m + '</span>');
        });

        // Numbers
        esc = esc.replace(/\\b(\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?)\\b/g, (m) => {
          return saveToken('<span style="color:#f0883e;font-weight:500;">' + m + '</span>');
        });

        // Keywords
        const kwRegex = /\\b(function|def|class|return|if|else|elif|for|while|const|let|var|import|from|export|default|async|await|try|catch|finally|throw|new|typeof|instanceof|interface|type|extends|implements|public|private|protected|static|readonly|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|JOIN|LEFT|RIGHT|INNER|GROUP|BY|ORDER|DESC|ASC|LIMIT|AND|OR|NOT|NULL|TRUE|FALSE|true|false|nil|None|self|this|int|str|float|bool|void)\\b/g;
        esc = esc.replace(kwRegex, (m) => {
          return saveToken('<span style="color:#ff7b72;font-weight:600;">' + m + '</span>');
        });

        // Functions
        esc = esc.replace(/\\b([a-zA-Z_]\\w*)(?=\\s*\\()/g, (m) => {
          return saveToken('<span style="color:#d2a8ff;">' + m + '</span>');
        });

        // Operators
        esc = esc.replace(/(=&gt;|===|!==|==|!=|&lt;=|&gt;=|\\+\\+|--|\\+=|-=|\\*=|\\/=|&amp;&amp;|\\|\\||[+\\-*%|^!])/g, (m) => {
          return saveToken('<span style="color:#79c0ff;">' + m + '</span>');
        });

        // Restore tokens
        esc = esc.replace(/«TOK(\\d+)»/g, (_, id) => tokens[Number(id)] || '');
        return esc;
      }

      // 2. Extract and protect fenced code blocks
      const codeBlocks = [];
      const codeBlockRegex = new RegExp('${BT3}([a-z0-9_-]*)[ \\\\t]*\\\\n([\\\\s\\\\S]*?)${BT3}', 'gi');
      src = src.replace(codeBlockRegex, (fullMatch, lang, code) => {
        const idx = codeBlocks.length;
        const cleanLang = (lang || '').trim() || 'code';
        const highlighted = highlightCodeLetters(code);
        
        codeBlocks.push(
          '<div class="code-wrapper">' +
            '<div class="code-bar">' +
              '<span class="code-badge">' + cleanLang + '</span>' +
              '<button type="button" class="copy-btn" onclick="copyCodeSnippet(this)" data-action="copy-code">Copy</button>' +
            '</div>' +
            '<pre><code class="language-' + cleanLang + '">' + highlighted.trimEnd() + '</code></pre>' +
          '</div>'
        );
        // Preserve line offsets because task checkboxes map back to source line numbers.
        const lineBreaks = (fullMatch.match(/\\n/g) || []).length;
        return '«BLOCKCODE' + idx + '»' + '\\n'.repeat(lineBreaks);
      });

      // 3. Extract and protect inline code
      const inlineCodes = [];
      const inlineRegex = new RegExp('${BT1}([^${BT1}\\\\n]+)${BT1}', 'g');
      src = src.replace(inlineRegex, (_, code) => {
        const idx = inlineCodes.length;
        const escaped = code
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        inlineCodes.push('<code>' + escaped + '</code>');
        return '«INLINECODE' + idx + '»';
      });

      // Helper for inline spans: bold, italic, strikethrough, links, images
      function parseInlineSpans(str) {
        if (!str) return '';
        // Escape user-authored HTML before adding any markup generated by this parser.
        let out = escapeHtmlText(str);

        // Skip inline markdown regexes on extreme single lines (e.g. pasted base64/minified bundles)
        if (str.length > 8000) {
          return out;
        }

        if (str.includes('[')) {
          out = out.replace(/!\\[([^\\]]*)\\]\\(([^)\\s]+)(?:\\s+&quot;([^)]*?)&quot;)?\\)/g, (match, alt, url, title) => {
            if (!isSafeMarkdownUrl(url, true)) return match;
            const titleAttr = title ? ' title="' + title + '"' : '';
            return '<img src="' + url + '" alt="' + alt + '"' + titleAttr + ' loading="lazy" style="max-width:100%;border-radius:6px;margin:8px 0;">';
          });

          out = out.replace(/\\[([^\\]]+)\\]\\(([^)\\s]+)(?:\\s+&quot;([^)]*?)&quot;)?\\)/g, (match, label, url, title) => {
            if (!isSafeMarkdownUrl(url, false)) return match;
            const titleAttr = title ? ' title="' + title + '"' : '';
            return '<a href="' + url + '"' + titleAttr + ' target="_blank" rel="noopener noreferrer">' + label + '</a>';
          });
        }

        if (str.includes('*')) {
          out = out.replace(/\\*\\*([^\\*]+)\\*\\*/g, '<strong>$1</strong>');
          out = out.replace(/(^|[^\\*])\\*([^\\*\\n]+)\\*([^\\*]|$)/g, '$1<em>$2</em>$3');
        }
        if (str.includes('_')) {
          out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
          out = out.replace(/(^|[^_])_([^_\\n]+)_([^_]|$)/g, '$1<em>$2</em>$3');
        }
        if (str.includes('~')) {
          out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
        }
        out = replaceArrows(out);
        return out;
      }

      // 4. Split into lines and parse block structures
      const lines = src.split('\\n');
      const blocks = [];
      let i = 0;

      const TASK_ITEM_RE = /^[ \\t]*[-*+][ \\t]+\\[([ xX])\\](?:[ \\t]+(.*)|[ \\t]*)$/;
      const TABLE_SEP_RE = /^[ \\t]*\\|?[\\s-:]+\\|[\\s-:|]*$/;
      function isTableStart(idx) {
        return (
          idx + 1 < lines.length &&
          lines[idx].trim().startsWith('|') &&
          TABLE_SEP_RE.test(lines[idx + 1])
        );
      }

      while (i < lines.length) {
        const prevI = i;
        const line = lines[i];

        // Blank lines
        if (!line.trim()) {
          i++;
          continue;
        }

        // Fenced code placeholder
        if (line.trim().startsWith('«BLOCKCODE')) {
          blocks.push(line.trim());
          i++;
          continue;
        }

        // Horizontal rules: --- or *** or ___
        if (/^[ \\t]*(?:---|\\*\\*\\*|___)[ \\t]*$/.test(line)) {
          blocks.push('<hr class="md-hr" />');
          i++;
          continue;
        }

        // Headings (H6 down to H1)
        const h6 = line.match(/^[ \\t]*######[ \\t]+(.*)$/);
        if (h6) { blocks.push('<h6>' + parseInlineSpans(h6[1].replace(/#+$/, '').trim()) + '</h6>'); i++; continue; }
        const h5 = line.match(/^[ \\t]*#####[ \\t]+(.*)$/);
        if (h5) { blocks.push('<h5>' + parseInlineSpans(h5[1].replace(/#+$/, '').trim()) + '</h5>'); i++; continue; }
        const h4 = line.match(/^[ \\t]*####[ \\t]+(.*)$/);
        if (h4) { blocks.push('<h4>' + parseInlineSpans(h4[1].replace(/#+$/, '').trim()) + '</h4>'); i++; continue; }
        const h3 = line.match(/^[ \\t]*###[ \\t]+(.*)$/);
        if (h3) { blocks.push('<h3>' + parseInlineSpans(h3[1].replace(/#+$/, '').trim()) + '</h3>'); i++; continue; }
        const h2 = line.match(/^[ \\t]*##[ \\t]+(.*)$/);
        if (h2) { blocks.push('<h2>' + parseInlineSpans(h2[1].replace(/#+$/, '').trim()) + '</h2>'); i++; continue; }
        const h1 = line.match(/^[ \\t]*#[ \\t]+(.*)$/);
        if (h1) { blocks.push('<h1>' + parseInlineSpans(h1[1].replace(/#+$/, '').trim()) + '</h1>'); i++; continue; }

        // Tables: GFM table with header row and separator line
        if (isTableStart(i)) {
          const tableLines = [];
          while (i < lines.length && lines[i].trim().startsWith('|')) {
            tableLines.push(lines[i].trim());
            i++;
          }
          if (tableLines.length >= 2) {
            const getCells = (row) => row.split('|').map(c => c.trim()).filter((c, idx, arr) => !(idx === 0 && c === '') && !(idx === arr.length - 1 && c === ''));
            const headerCells = getCells(tableLines[0]);
            const alignDefs = getCells(tableLines[1]);
            const aligns = alignDefs.map(def => {
              if (def.startsWith(':') && def.endsWith(':')) return 'center';
              if (def.endsWith(':')) return 'right';
              return 'left';
            });

            let tableHtml = '<div class="table-wrap"><table class="md-table"><thead><tr>';
            headerCells.forEach((th, idx) => {
              const align = aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '';
              tableHtml += '<th' + align + '>' + parseInlineSpans(th) + '</th>';
            });
            tableHtml += '</tr></thead><tbody>';

            for (let r = 2; r < tableLines.length; r++) {
              const rowCells = getCells(tableLines[r]);
              tableHtml += '<tr>';
              rowCells.forEach((td, idx) => {
                const align = aligns[idx] ? ' style="text-align:' + aligns[idx] + '"' : '';
                tableHtml += '<td' + align + '>' + parseInlineSpans(td) + '</td>';
              });
              tableHtml += '</tr>';
            }
            tableHtml += '</tbody></table></div>';
            blocks.push(tableHtml);
            continue;
          }
        }

        // Blockquote: lines starting with >
        if (/^[ \\t]*>/.test(line)) {
          const quoteLines = [];
          while (i < lines.length && /^[ \\t]*>/.test(lines[i])) {
            quoteLines.push(lines[i].replace(/^[ \\t]*>[ \\t]?/, ''));
            i++;
          }
          blocks.push('<blockquote class="md-quote"><p>' + quoteLines.map(parseInlineSpans).join('<br>') + '</p></blockquote>');
          continue;
        }

        // Task Checklist: - [x] or - [ ] (with or without trailing text)
        if (TASK_ITEM_RE.test(line)) {
          let taskHtml = '<ul class="task-list">';
          while (i < lines.length) {
            const taskMatch = lines[i].match(TASK_ITEM_RE);
            if (!taskMatch) break;
            const isChecked = taskMatch[1].toLowerCase() === 'x';
            taskHtml += '<li class="task-item' + (isChecked ? ' checked' : '') + '"><input type="checkbox" data-task-line="' + i + '" ' + (isChecked ? 'checked' : '') + '><span>' + parseInlineSpans(taskMatch[2] || '') + '</span></li>';
            i++;
          }
          taskHtml += '</ul>';
          blocks.push(taskHtml);
          continue;
        }

        // Bullet list: - or * or +
        if (/^[ \\t]*[-*+][ \\t]+(.*)$/.test(line)) {
          let listHtml = '<ul class="md-list">';
          while (i < lines.length) {
            if (TASK_ITEM_RE.test(lines[i])) break;
            const liMatch = lines[i].match(/^[ \\t]*[-*+][ \\t]+(.*)$/);
            if (!liMatch) break;
            listHtml += '<li>' + parseInlineSpans(liMatch[1]) + '</li>';
            i++;
          }
          listHtml += '</ul>';
          blocks.push(listHtml);
          continue;
        }

        // Numbered list: 1. or 2.
        if (/^[ \\t]*\\d+\\.[ \\t]+(.*)$/.test(line)) {
          let listHtml = '<ol class="md-list md-ol">';
          while (i < lines.length) {
            const olMatch = lines[i].match(/^[ \\t]*\\d+\\.[ \\t]+(.*)$/);
            if (!olMatch) break;
            listHtml += '<li>' + parseInlineSpans(olMatch[1]) + '</li>';
            i++;
          }
          listHtml += '</ol>';
          blocks.push(listHtml);
          continue;
        }

        // Regular paragraph: collect contiguous text lines
        const paraLines = [];
        while (
          i < lines.length &&
          lines[i].trim() &&
          !lines[i].trim().startsWith('«BLOCKCODE') &&
          !/^[ \\t]*#{1,6}[ \\t]+/.test(lines[i]) &&
          !/^[ \\t]*(?:---|\\*\\*\\*|___)[ \\t]*$/.test(lines[i]) &&
          !/^[ \\t]*>/.test(lines[i]) &&
          !/^[ \\t]*[-*+][ \\t]+/.test(lines[i]) &&
          !/^[ \\t]*\\d+\\.[ \\t]+/.test(lines[i]) &&
          !isTableStart(i)
        ) {
          paraLines.push(lines[i]);
          i++;
        }
        if (paraLines.length > 0) {
          blocks.push('<p class="md-p">' + paraLines.map(parseInlineSpans).join('<br>') + '</p>');
        }

        // Safety guard: guarantee loop progress so malformed syntax can never hang the browser
        if (i === prevI) {
          blocks.push('<p class="md-p">' + parseInlineSpans(lines[i]) + '</p>');
          i++;
        }
      }

      // 5. Restore code placeholders
      let finalHtml = blocks.join('\\n');
      finalHtml = finalHtml.replace(/«BLOCKCODE(\\d+)»/g, (_, idx) => codeBlocks[Number(idx)] || '');
      finalHtml = finalHtml.replace(/«INLINECODE(\\d+)»/g, (_, idx) => inlineCodes[Number(idx)] || '');

      return finalHtml;
    }

    function toggleTaskCheckbox(lineIndex, isChecked) {
      const n = getActive();
      if (!n) return;
      const lines = n.content.split('\\n');
      if (lines[lineIndex]) {
        lines[lineIndex] = lines[lineIndex].replace(/\\[([ xX])\\]/, isChecked ? '[x]' : '[ ]');
        n.content = lines.join('\\n');
        n.updatedAt = Date.now();
        document.getElementById('content-input').value = n.content;
        setDirty(true);
        updatePreview();
      }
    }

    async function copyCodeSnippet(btn) {
      const code = btn.closest('.code-wrapper')?.querySelector('code')?.innerText || '';
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(code);
        } else {
          fallbackCopy(code);
        }
      } catch (error) {
        fallbackCopy(code);
      }
      const old = btn.innerText;
      btn.innerText = 'Copied!';
      btn.style.color = '#34d399';
      window.setTimeout(() => {
        btn.innerText = old;
        btn.style.color = '';
      }, 1500);
    }

    function render() {
      const n = getActive();
      const titleInput = document.getElementById('title-input');
      const contentInput = document.getElementById('content-input');
      const headerTitle = document.getElementById('header-title');
      const previewTitle = document.getElementById('preview-title');
      const previewBody = document.getElementById('preview-body');
      const statLines = document.getElementById('stat-lines');
      const delBtn = document.getElementById('del-btn');

      if (!n) {
        titleInput.value = '';
        contentInput.value = '';
        titleInput.disabled = true;
        contentInput.disabled = true;
        contentInput.placeholder = 'No pages available. Create a new page to start typing.';
        if (headerTitle) headerTitle.innerText = 'No page selected';
        if (previewTitle) previewTitle.style.display = 'none';
        if (delBtn) delBtn.style.display = 'none';
        if (previewBody) {
          previewBody.innerHTML = '<div style="text-align:center;padding:64px 20px;color:var(--text-dim);">' +
            '<div style="font-size:36px;margin-bottom:12px;opacity:0.6;">📄</div>' +
            '<p style="font-size:16px;font-weight:600;margin-bottom:6px;color:var(--text);">No pages</p>' +
            '<p style="font-size:13px;opacity:0.8;margin-bottom:20px;">All pages have been deleted.</p>' +
            '<button type="button" data-action="create-note" style="background:var(--accent);color:#fff;padding:8px 18px;border-radius:8px;font-size:13px;font-weight:600;border:none;cursor:pointer;">+ Create New Page</button>' +
          '</div>';
        }
        if (statLines) statLines.innerText = '0 lines';
        renderNotes();
        return;
      }

      if (delBtn) delBtn.style.display = 'inline-flex';
      titleInput.disabled = false;
      contentInput.disabled = false;
      contentInput.placeholder = 'Write or paste markdown / code here...';
      titleInput.value = n.title;
      contentInput.value = n.content;
      if (headerTitle) headerTitle.innerText = replaceArrows(n.title || 'Untitled');
      if (previewTitle) {
        previewTitle.innerText = replaceArrows(n.title || 'Untitled');
        previewTitle.style.display = 'block';
      }
      if (previewBody) {
        if (currentViewMode === 'write') {
          previewStale = true;
        } else {
          previewBody.innerHTML = buildPreviewHtml(n.content);
          previewStale = false;
        }
      }
      if (statLines) statLines.innerText = countLinesFast(n.content) + ' lines';
      renderNotes();
    }

    function setSort(field) {
      if (field === 'createdAt') {
        if (sortBy === 'createdAt') {
          dateOrder = dateOrder === 'desc' ? 'asc' : 'desc';
        } else {
          sortBy = 'createdAt';
        }
      } else if (field === 'title') {
        if (sortBy === 'title') {
          nameOrder = nameOrder === 'asc' ? 'desc' : 'asc';
        } else {
          sortBy = 'title';
        }
      }
      sortOrder = sortBy === 'title' ? nameOrder : dateOrder;
      try {
        localStorage.setItem('notepad_dark_sort_by_v2', sortBy);
        localStorage.setItem('notepad_date_sort_order_v2', dateOrder);
        localStorage.setItem('notepad_name_sort_order_v2', nameOrder);
        localStorage.setItem('notepad_dark_sort_order_v2', sortOrder);
      } catch (e) {}
      updateSortUI();
      renderNotes();
    }

    function updateSortUI() {
      const dateBtn = document.getElementById('sort-date-btn');
      const nameBtn = document.getElementById('sort-name-btn');
      const dateDir = document.getElementById('sort-date-dir');
      const nameDir = document.getElementById('sort-name-dir');
      if (dateBtn) {
        dateBtn.className = 'tool-btn' + (sortBy === 'createdAt' ? ' active' : '');
        dateBtn.title = 'Sort by creation date (' + (dateOrder === 'desc' ? 'Newest first' : 'Oldest first') + ')';
      }
      if (nameBtn) {
        nameBtn.className = 'tool-btn' + (sortBy === 'title' ? ' active' : '');
        nameBtn.title = 'Sort by name (' + (nameOrder === 'asc' ? 'A to Z' : 'Z to A') + ')';
      }
      if (dateDir) dateDir.innerText = dateOrder === 'desc' ? '↓' : '↑';
      if (nameDir) nameDir.innerText = nameOrder === 'asc' ? 'A-Z' : 'Z-A';
    }

    function getSortedNotes(list) {
      return [...list].sort((a, b) => {
        if (sortBy === 'title') {
          const comp = (a.title || '').trim().toLowerCase().localeCompare((b.title || '').trim().toLowerCase());
          return nameOrder === 'asc' ? comp : -comp;
        } else {
          const timeA = a.createdAt || a.updatedAt || 0;
          const timeB = b.createdAt || b.updatedAt || 0;
          return dateOrder === 'asc' ? timeA - timeB : timeB - timeA;
        }
      });
    }

    function togglePin(id, e) {
      if (e) e.stopPropagation();
      const n = notes.find(item => item.id === id);
      if (!n) return;
      n.isPinned = !n.isPinned;
      n.updatedAt = Date.now();
      setDirty(true);
      saveToStorage();
      renderNotes();
    }

    function renderNoteHtml(n) {
      const isActive = n.id === activeId;
      const isPinned = Boolean(n.isPinned);
      const id = escapeHtmlText(n.id);
      const title = escapeHtmlText(replaceArrows(n.title || 'Untitled'));
      const pinButton = isPinned
        ? '<button type="button" data-action="toggle-pin" title="Unpin note" aria-label="Unpin note" style="padding:2px 4px;font-size:11px;background:transparent;border:none;cursor:pointer;color:#a5b4fc;">📌</button>'
        : '<button type="button" data-action="toggle-pin" title="Pin note" aria-label="Pin note" style="padding:2px 4px;font-size:11px;background:transparent;border:none;cursor:pointer;color:var(--text-dim);opacity:.5;">📍</button>';

      return '<div class="note-item ' + (isActive ? 'active' : '') + '" data-note-id="' + id + '" role="button" tabindex="0" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:6px;margin-bottom:2px;">' +
        '<div style="flex:1;font-size:13px;overflow-wrap:anywhere;">' + title + '</div>' +
        '<div style="display:flex;align-items:center;gap:2px;">' + pinButton + '</div>' +
      '</div>';
    }

    function renderNotes() {
      const searchEl = document.getElementById('search');
      const q = (searchEl ? searchEl.value : '').toLowerCase();
      const filtered = notes.filter(n => (n.title || '').toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q));
      const sorted = getSortedNotes(filtered);
      const pinned = sorted.filter(n => n.isPinned);
      const unpinned = sorted.filter(n => !n.isPinned);

      const countEl = document.getElementById('page-count');
      if (countEl) countEl.innerText = notes.length + (notes.length === 1 ? ' page' : ' pages');

      if (notes.length === 0) {
        const notesList = document.getElementById('notes-list');
        if (notesList) {
          notesList.innerHTML = '<div style="padding: 24px 12px; text-align: center; color: var(--text-dim); font-size: 12px;">' +
            '<p style="margin-bottom: 12px;">No pages yet</p>' +
            '<button type="button" data-action="create-note" style="background: var(--accent); color: #fff; border: none; padding: 5px 12px; border-radius: 6px; font-size: 11px; font-weight: 500; cursor: pointer;">+ Create First Page</button>' +
          '</div>';
        }
        return;
      }

      let html = '';
      if (pinned.length > 0) {
        html += '<div style="font-size: 10px; font-weight: 600; color: #818cf8; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 6px; margin-bottom: 2px;">📌 Pinned (' + pinned.length + ')</div>' +
          pinned.map(renderNoteHtml).join('') +
          '<div style="height: 8px;"></div>';
      }

      if (pinned.length > 0) {
        html += '<div style="font-size: 10px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; padding: 4px 6px; margin-bottom: 2px;">Pages (' + unpinned.length + ')</div>';
      }

      html += unpinned.map(renderNoteHtml).join('');

      if (filtered.length === 0) {
        html = '<div style="padding: 16px; text-align: center; color: var(--text-dim); font-size: 12px;">No pages found</div>';
      }

      const listEl = document.getElementById('notes-list');
      if (listEl) listEl.innerHTML = html;
    }

    let pendingDeleteId = null;

    function deleteActiveNotePrompt() {
      const n = getActive();
      if (!n) return;
      pendingDeleteId = n.id;
      const msgEl = document.getElementById('delete-modal-msg');
      if (msgEl) {
        msgEl.innerText = 'Are you sure you want to delete "' + (n.title || 'Untitled') + '"? This action cannot be undone.';
      }
      const modal = document.getElementById('delete-modal-overlay');
      if (modal) modal.style.display = 'flex';
    }

    function closeDeleteModal() {
      pendingDeleteId = null;
      const modal = document.getElementById('delete-modal-overlay');
      if (modal) modal.style.display = 'none';
    }

    function confirmDeleteExecute() {
      if (pendingDeleteId) {
        deleteNote(pendingDeleteId);
      }
      closeDeleteModal();
    }

    function deleteNote(id, e) {
      if (e) e.stopPropagation();
      notes = notes.filter(n => n.id !== id);
      if (notes.length === 0) {
        activeId = '';
      } else if (activeId === id) {
        activeId = notes[0].id;
      }
      setDirty(true);
      saveToStorage();
      render();
    }

    function updatePreview(shouldRenderNotes = false) {
      const n = getActive();
      if (!n) {
        render();
        return;
      }
      document.getElementById('header-title').innerText = replaceArrows(n.title || 'Untitled');
      const previewTitle = document.getElementById('preview-title');
      if (previewTitle) {
        previewTitle.innerText = replaceArrows(n.title || 'Untitled');
        previewTitle.style.display = 'block';
      }
      if (currentViewMode === 'write') {
        previewStale = true;
      } else {
        document.getElementById('preview-body').innerHTML = buildPreviewHtml(n.content);
        previewStale = false;
      }
      document.getElementById('stat-lines').innerText = countLinesFast(n.content) + ' lines';
      if (shouldRenderNotes) renderNotes();
    }

    function schedulePreviewUpdate() {
      if (previewDebounceTimer) {
        window.clearTimeout(previewDebounceTimer);
        previewDebounceTimer = null;
      }
      const n = getActive();
      if (!n) return;
      if (currentViewMode === 'write') {
        previewStale = true;
        return;
      }
      const len = n.content.length;
      if (len < 4000) {
        updatePreview(false);
        return;
      }
      const delay = len > 60000 ? 280 : 120;
      previewDebounceTimer = window.setTimeout(() => {
        previewDebounceTimer = null;
        updatePreview(false);
      }, delay);
    }

    function onContent() {
      const n = getActive();
      if (!n) return;
      n.content = document.getElementById('content-input').value;
      n.updatedAt = Date.now();
      let titleChanged = false;
      if (!n.title || n.title === 'Untitled' || n.title === 'Untitled Note') {
        const sample = n.content.length > 500 ? n.content.slice(0, 500) : n.content;
        const firstLine = sample.split('\\n')[0].replace(/^#+\\s*/, '').trim();
        if (firstLine) {
          n.title = firstLine.slice(0, 30);
          document.getElementById('title-input').value = n.title;
          titleChanged = true;
        }
      }
      if (n.content.length <= PREVIEW_CHUNK_CHARS) {
        previewRenderLimit = PREVIEW_CHUNK_CHARS;
      }
      setDirty(true);
      document.getElementById('stat-lines').innerText = countLinesFast(n.content) + ' lines';
      const searchEl = document.getElementById('search');
      if (titleChanged || (searchEl && searchEl.value.trim())) {
        renderNotes();
      }
      schedulePreviewUpdate();
    }

    function onTitle() {
      const n = getActive();
      if (!n) return;
      n.title = document.getElementById('title-input').value;
      n.updatedAt = Date.now();
      setDirty(true);
      document.getElementById('header-title').innerText = replaceArrows(n.title || 'Untitled');
      const previewTitle = document.getElementById('preview-title');
      if (previewTitle) {
        previewTitle.innerText = replaceArrows(n.title || 'Untitled');
      }
      renderNotes();
    }

    function setDirty(isDirty, customMsg) {
      const btn = document.getElementById('save-btn');
      const st = document.getElementById('save-status');
      if (isDirty) {
        if (btn) btn.textContent = '💾 Save All Changes *';
        if (st) {
          st.innerText = 'Unsaved changes';
          st.style.color = '#f59e0b';
        }
      } else {
        if (btn) btn.textContent = '💾 Save All Changes';
        if (st) {
          st.innerText = customMsg || 'Saved in file';
          st.style.color = '#34d399';
        }
      }
    }

    function flushCurrentInputs() {
      const n = getActive();
      if (n) {
        const titleEl = document.getElementById('title-input');
        const contentEl = document.getElementById('content-input');
        if (titleEl) n.title = titleEl.value;
        if (contentEl) n.content = contentEl.value;
        n.updatedAt = Date.now();
      }
    }

    function saveToStorage() {
      try {
        localStorage.setItem(KEY, JSON.stringify(notes));
      } catch (e) {}
    }

    // Generates the self-contained HTML file string containing all notes embedded in itself
    function generateUpdatedSelfHtml() {
      flushCurrentInputs();
      const payload = {
        notes: notes,
        activeNoteId: activeId,
        sortBy: sortBy,
        sortOrder: sortBy === 'title' ? nameOrder : dateOrder,
        dateOrder: dateOrder,
        nameOrder: nameOrder,
        theme: theme
      };
      const docClone = document.documentElement.cloneNode(true);
      docClone.setAttribute('data-theme', theme);

      // Persist a clean, non-modal UI state in the generated standalone file.
      docClone.querySelector('#save-status')?.replaceChildren('Saved in file');
      const savedStatus = docClone.querySelector('#save-status');
      if (savedStatus) savedStatus.style.color = '#34d399';
      const savedButton = docClone.querySelector('#save-btn');
      if (savedButton) {
        savedButton.textContent = '💾 Save All Changes';
        savedButton.style.color = '';
      }
      docClone.querySelector('#save-guide-modal')?.style.setProperty('display', 'none');
      docClone.querySelector('#delete-modal-overlay')?.style.setProperty('display', 'none');
      docClone.querySelector('#sidebar')?.classList.remove('mobile-open');
      docClone.querySelector('#sidebar-backdrop')?.classList.remove('mobile-open');

      // Update the embedded JSON data tag
      let dataTag = docClone.querySelector('#embedded-notes-data');
      if (!dataTag) {
        dataTag = document.createElement('script');
        dataTag.id = 'embedded-notes-data';
        dataTag.type = 'application/json';
        docClone.querySelector('body')?.prepend(dataTag);
      }
      const safeNotesJson = JSON.stringify(payload, null, 2).replace(/</g, '\\\\u003c').replace(/>/g, '\\\\u003e');
      dataTag.textContent = '\\n' + safeNotesJson + '\\n  ';

      const titleTag = docClone.querySelector('title');
      const active = getActive();
      if (titleTag && active) {
        titleTag.textContent = active.title || 'Notes';
      }

      return '<!DOCTYPE html>\\n' + docClone.outerHTML;
    }

    function showSaveBtnSuccess(text) {
      const btn = document.getElementById('save-btn');
      if (!btn) return;
      btn.textContent = String(text ?? '');
      btn.style.color = '#34d399';
      setTimeout(() => {
        btn.textContent = '💾 Save All Changes';
        btn.style.color = '';
      }, 2200);
    }

    async function saveNote() {
      flushCurrentInputs();
      saveToStorage();
      const count = notes.length;
      const countLabel = count === 1 ? '1 page' : count + ' pages';

      const hasFSA = 'showSaveFilePicker' in window;

      // 1. Direct in-place write to existing File System handle (Chrome, Edge, Chromium)
      if (hasFSA) {
        if (!fileHandle) {
          fileHandle = await getStoredHandle();
        }

        if (fileHandle) {
          try {
            const hasPerm = await verifyHandlePermission(fileHandle);
            if (hasPerm) {
              const updatedHtml = generateUpdatedSelfHtml();
              const writable = await fileHandle.createWritable();
              await writable.write(updatedHtml);
              await writable.close();
              setDirty(false, 'Saved in ' + fileHandle.name);
              showSaveBtnSuccess('✓ Saved to ' + fileHandle.name);
              updateFileIndicator(fileHandle.name, true);
              return;
            }
          } catch (err) {
            console.warn('Could not write to cached fileHandle', err);
            fileHandle = null;
            await clearStoredHandleInDb();
          }
        }

        // 2. First-time save or link in Chrome/Edge: Establish handle to file on disk
        try {
          fileHandle = await window.showSaveFilePicker({
            suggestedName: currentFilename || 'notepad.html',
            types: [{
              description: 'HTML Notepad Document',
              accept: { 'text/html': ['.html', '.htm'] }
            }]
          });
          if (fileHandle) {
            await storeHandleInDb(fileHandle);
            currentFilename = fileHandle.name;
            const updatedHtml = generateUpdatedSelfHtml();
            const writable = await fileHandle.createWritable();
            await writable.write(updatedHtml);
            await writable.close();
            setDirty(false, 'Saved in ' + fileHandle.name);
            showSaveBtnSuccess('✓ Saved to ' + fileHandle.name);
            updateFileIndicator(fileHandle.name, true);
            return;
          }
        } catch (err) {
          if (err.name === 'AbortError') {
            setDirty(false, 'Saved in browser storage');
            showSaveBtnSuccess('✓ Saved in browser');
            return;
          }
          console.warn('showSaveFilePicker failed', err);
        }
      }

      // 3. Fallback for Firefox and browsers without File System Access API
      const updatedHtml = generateUpdatedSelfHtml();
      downloadUpdatedHtml(updatedHtml);
      setDirty(false, 'Saved ' + countLabel);
      showSaveBtnSuccess('✓ Saved (' + countLabel + ')');
      showFirefoxNoticeIfNeeded();
    }

    async function linkOrOpenFile() {
      if ('showOpenFilePicker' in window) {
        try {
          const [handle] = await window.showOpenFilePicker({
            types: [{
              description: 'HTML Notepad Document',
              accept: { 'text/html': ['.html', '.htm'] }
            }],
            multiple: false
          });
          if (handle) {
            fileHandle = handle;
            await storeHandleInDb(handle);
            currentFilename = handle.name;
            const file = await handle.getFile();
            const text = await file.text();
            loadNotesFromHtmlText(text, handle.name);
            updateFileIndicator(handle.name, true);
            showSaveBtnSuccess('✓ Linked to ' + handle.name);
          }
        } catch (e) {
          if (e.name !== 'AbortError') console.error('showOpenFilePicker error', e);
        }
      } else {
        const inp = document.getElementById('file-loader-input');
        if (inp) inp.click();
      }
    }

    function handleFileInput(e) {
      const file = e.target && e.target.files && e.target.files[0];
      if (file) {
        currentFilename = file.name;
        const reader = new FileReader();
        reader.onload = () => {
          loadNotesFromHtmlText(reader.result, file.name);
          updateFileIndicator(file.name, false);
        };
        reader.readAsText(file);
        e.target.value = '';
      }
    }

    function downloadUpdatedHtml(htmlContent) {
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = currentFilename || 'notepad.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function loadNotesFromHtmlText(htmlText, filename) {
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');
        const embedded = doc.getElementById('embedded-notes-data');
        let parsed = null;
        if (embedded && embedded.textContent.trim()) {
          parsed = JSON.parse(embedded.textContent);
        }
        if (parsed) {
          if (Array.isArray(parsed.notes)) {
            notes = normalizeNotes(parsed.notes);
            if (parsed.activeNoteId) activeId = parsed.activeNoteId;
            if (parsed.sortBy === 'createdAt' || parsed.sortBy === 'title') sortBy = parsed.sortBy;
            if (parsed.dateOrder === 'asc' || parsed.dateOrder === 'desc') dateOrder = parsed.dateOrder;
            if (parsed.nameOrder === 'asc' || parsed.nameOrder === 'desc') nameOrder = parsed.nameOrder;
            if ((parsed.sortOrder === 'asc' || parsed.sortOrder === 'desc') && !parsed.dateOrder && !parsed.nameOrder) {
              if (sortBy === 'title') nameOrder = parsed.sortOrder;
              else dateOrder = parsed.sortOrder;
            }
            sortOrder = sortBy === 'title' ? nameOrder : dateOrder;
            if (['dark', 'oled', 'sepia'].includes(parsed.theme)) setTheme(parsed.theme);
          } else if (Array.isArray(parsed)) {
            notes = normalizeNotes(parsed);
            if (notes.length > 0) activeId = notes[0].id;
          }
          if (!notes.some(note => note.id === activeId)) activeId = notes[0]?.id || '';
          saveToStorage();
          updateSortUI();
          render();
          setDirty(false, 'Loaded ' + notes.length + ' pages from ' + (filename || 'file'));
          showSaveBtnSuccess('✓ Loaded ' + notes.length + ' pages');
        } else {
          showSaveBtnSuccess('No pages found');
        }
      } catch (err) {
        console.error('Failed to parse notes from file', err);
        showSaveBtnSuccess('Invalid HTML file');
      }
    }

    function fallbackCopy(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) {}
    }

    function copyNoteText() {
      const n = getActive();
      if (!n) return;
      const text = n.content;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
      const btn = document.getElementById('copy-btn');
      if (btn) {
        const old = btn.innerText;
        btn.innerText = 'Copied!';
        btn.style.color = '#34d399';
        setTimeout(() => {
          btn.innerText = old;
          btn.style.color = '';
        }, 1800);
      }
    }

    function createNote() {
      const n = { id: String(Date.now()), title: 'Untitled Note', content: '', createdAt: Date.now(), updatedAt: Date.now() };
      notes.unshift(n);
      activeId = n.id;
      previewRenderLimit = PREVIEW_CHUNK_CHARS;
      setDirty(true);
      saveToStorage();
      render();
      closeMobileSidebar();
      const contentEl = document.getElementById('content-input');
      if (contentEl) contentEl.focus();
    }

    function select(id) {
      saveToStorage();
      activeId = id;
      previewRenderLimit = PREVIEW_CHUNK_CHARS;
      render();
      closeMobileSidebar();
    }

    function fmt(pre, suf, ph) {
      if (typeof suf === 'undefined') {
        insertFmt(pre);
      } else {
        applyFormat(pre, suf, ph);
      }
    }

    function insertFmt(type) {
      if (notes.length === 0) {
        createNote();
      }
      let pre = '', suf = '', ph = '';
      switch (type) {
        case 'bold': pre = '**'; suf = '**'; ph = 'bold text'; break;
        case 'italic': pre = '*'; suf = '*'; ph = 'italic text'; break;
        case 'strike': pre = '~~'; suf = '~~'; ph = 'strikethrough text'; break;
        case 'h1': pre = '# '; suf = ''; ph = 'Heading 1'; break;
        case 'h2': pre = '## '; suf = ''; ph = 'Heading 2'; break;
        case 'h3': pre = '### '; suf = ''; ph = 'Heading 3'; break;
        case 'h4': pre = '#### '; suf = ''; ph = 'Heading 4'; break;
        case 'code': pre = '${BT1}'; suf = '${BT1}'; ph = 'code'; break;
        case 'code-block': pre = '\\n${BT3}javascript\\n'; suf = '\\n${BT3}\\n'; ph = '// Paste code here'; break;
        case 'bullet': pre = '- '; suf = ''; ph = 'List item'; break;
        case 'numbered': pre = '1. '; suf = ''; ph = 'Numbered item'; break;
        case 'task': pre = '- [ ] '; suf = ''; ph = 'Task item'; break;
        case 'quote': pre = '> '; suf = ''; ph = 'Quote text'; break;
        case 'table': pre = '\\n| Column 1 | Column 2 |\\n| :--- | :--- |\\n| Data 1 | Data 2 |\\n'; suf = ''; ph = ''; break;
        case 'link': pre = '['; suf = '](https://example.com)'; ph = 'Link label'; break;
        case 'hr': pre = '\\n---\\n'; suf = ''; ph = ''; break;
      }
      applyFormat(pre, suf, ph);
    }

    function applyFormat(pre, suf, ph) {
      const ta = document.getElementById('content-input');
      if (!ta) return;
      const s = ta.selectionStart || 0;
      const e = ta.selectionEnd || 0;
      const sel = ta.value.substring(s, e) || ph;
      ta.value = ta.value.substring(0, s) + pre + sel + suf + ta.value.substring(e);
      ta.focus();
      ta.selectionStart = s + pre.length;
      ta.selectionEnd = s + pre.length + sel.length;
      onContent();
    }

    function onKey(e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        const ta = e.target;
        const s = ta.selectionStart;
        ta.value = ta.value.substring(0, s) + '  ' + ta.value.substring(ta.selectionEnd);
        ta.selectionStart = ta.selectionEnd = s + 2;
        onContent();
      }
    }

    let currentViewMode = 'split';
    let isSyncingScroll = null;

    function syncScroll(source) {
      if (currentViewMode !== 'split') return;
      const ed = document.getElementById('content-input');
      const pv = document.getElementById('preview-pane');
      if (!ed || !pv) return;

      if (source === 'editor') {
        if (isSyncingScroll === 'preview') {
          isSyncingScroll = null;
          return;
        }
        const edMax = ed.scrollHeight - ed.clientHeight;
        const pvMax = pv.scrollHeight - pv.clientHeight;
        if (edMax > 0 && pvMax > 0) {
          isSyncingScroll = 'editor';
          pv.scrollTop = (ed.scrollTop / edMax) * pvMax;
        }
      } else if (source === 'preview') {
        if (isSyncingScroll === 'editor') {
          isSyncingScroll = null;
          return;
        }
        const edMax = ed.scrollHeight - ed.clientHeight;
        const pvMax = pv.scrollHeight - pv.clientHeight;
        if (edMax > 0 && pvMax > 0) {
          isSyncingScroll = 'preview';
          ed.scrollTop = (pv.scrollTop / pvMax) * edMax;
        }
      }
    }

    function setView(m) {
      currentViewMode = m;
      document.getElementById('editor-pane').style.display = m === 'preview' ? 'none' : 'flex';
      document.getElementById('preview-pane').style.display = m === 'write' ? 'none' : 'block';
      document.getElementById('vbtn-split').className = 'tool-btn' + (m === 'split' ? ' active' : '');
      document.getElementById('vbtn-write').className = 'tool-btn' + (m === 'write' ? ' active' : '');
      document.getElementById('vbtn-preview').className = 'tool-btn' + (m === 'preview' ? ' active' : '');
      if (m !== 'write' && previewStale) {
        updatePreview(false);
      }
    }

    function downloadMd() {
      const n = getActive();
      if (!n) return;
      const url = URL.createObjectURL(new Blob([n.content], { type: 'text/markdown;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = (n.title || 'note').replace(/[^a-z0-9._-]+/gi, '_') + '.md';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    window.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveNote(); }
      if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); createNote(); }
    });

    window.addEventListener('dragover', e => { e.preventDefault(); });
    window.addEventListener('drop', async e => {
      e.preventDefault();
      const item = e.dataTransfer && e.dataTransfer.items && e.dataTransfer.items[0];
      if (item && item.getAsFileSystemHandle) {
        try {
          const handle = await item.getAsFileSystemHandle();
          if (handle && handle.kind === 'file') {
            fileHandle = handle;
            await storeHandleInDb(handle);
            currentFilename = handle.name;
            const file = await handle.getFile();
            const text = await file.text();
            loadNotesFromHtmlText(text, handle.name);
            updateFileIndicator(handle.name, true);
            showSaveBtnSuccess('✓ Linked to ' + handle.name);
            return;
          }
        } catch (err) {
          console.warn('Could not get handle from drop', err);
        }
      }
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file && (file.type === 'text/html' || file.name.endsWith('.html') || file.name.endsWith('.htm'))) {
        currentFilename = file.name;
        const reader = new FileReader();
        reader.onload = () => {
          loadNotesFromHtmlText(reader.result, file.name);
          updateFileIndicator(file.name, false);
        };
        reader.readAsText(file);
      }
    });

    const notesListElement = document.getElementById('notes-list');
    notesListElement?.addEventListener('click', event => {
      const action = event.target.closest('[data-action]');
      if (action?.dataset.action === 'create-note') {
        event.stopPropagation();
        createNote();
        return;
      }
      const noteItem = event.target.closest('.note-item[data-note-id]');
      if (!noteItem) return;
      if (action?.dataset.action === 'toggle-pin') {
        event.stopPropagation();
        togglePin(noteItem.dataset.noteId);
        return;
      }
      select(noteItem.dataset.noteId);
    });
    notesListElement?.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const noteItem = event.target.closest('.note-item[data-note-id]');
      if (!noteItem || event.target.closest('button')) return;
      event.preventDefault();
      select(noteItem.dataset.noteId);
    });

    const previewBodyElement = document.getElementById('preview-body');
    previewBodyElement?.addEventListener('click', event => {
      const action = event.target.closest('[data-action]');
      if (action?.dataset.action === 'copy-code') copyCodeSnippet(action);
      if (action?.dataset.action === 'create-note') createNote();
      if (action?.dataset.action === 'load-more-preview') {
        previewRenderLimit += PREVIEW_CHUNK_CHARS;
        updatePreview(false);
      }
      if (action?.dataset.action === 'render-all-preview') {
        const n = getActive();
        if (n) {
          previewRenderLimit = n.content.length;
          updatePreview(false);
        }
      }
    });
    previewBodyElement?.addEventListener('change', event => {
      const checkbox = event.target.closest('input[data-task-line]');
      if (checkbox) toggleTaskCheckbox(Number(checkbox.dataset.taskLine), checkbox.checked);
    });

    render();
    updateSortUI();
    updateThemeUI();
    initFileHandle();
  </script>
</body>
</html>`;
}
