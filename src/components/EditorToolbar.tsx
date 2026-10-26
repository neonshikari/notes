import React from 'react';
import { 
  Bold, 
  Italic, 
  Strikethrough, 
  Heading1, 
  Heading2, 
  Heading3, 
  Code, 
  FileCode, 
  List, 
  ListOrdered, 
  CheckSquare, 
  Quote, 
  Table, 
  Link as LinkIcon, 
  Minus, 
  Columns2, 
  Edit3, 
  Eye, 
  Download,
  Copy,
  Check
} from 'lucide-react';
import { ViewMode, ThemeMode } from '../types';

interface EditorToolbarProps {
  onInsertFormat: (prefix: string, suffix?: string, defaultPlaceholder?: string) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  onExportMarkdown: () => void;
  onExportHtml?: () => void;
  onCopyContent: () => void;
  isCopied: boolean;
  theme?: ThemeMode;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  onInsertFormat,
  viewMode,
  onChangeViewMode,
  onExportMarkdown,
  onExportHtml,
  onCopyContent,
  isCopied,
  theme = 'dark',
}) => {
  // Prevent focus loss from textarea on mousedown
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const isSepia = theme === 'sepia';
  const isOled = theme === 'oled';

  const toolbarBg = isSepia 
    ? 'bg-[#eddcb9] border-[#e2d0ab] text-[#3c2415]' 
    : isOled 
    ? 'bg-black border-zinc-800 text-slate-300' 
    : 'bg-[#0c111d] border-white/8 text-slate-300';

  return (
    <div className={`flex items-center justify-between gap-2 px-3 py-2 border-b text-xs overflow-x-auto select-none ${toolbarBg}`}>
      {/* Formatting tools */}
      <div className="flex items-center gap-0.5 shrink-0 overflow-x-auto">
        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('**', '**', 'bold text')}
          title="Bold"
          aria-label="Bold text"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Bold size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('*', '*', 'italic text')}
          title="Italic"
          aria-label="Italic text"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Italic size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('~~', '~~', 'strikethrough text')}
          title="Strikethrough"
          aria-label="Strikethrough text"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Strikethrough size={15} />
        </button>

        <div className="w-[1px] h-4 bg-white/10 mx-1 shrink-0" />

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('# ', '', 'Heading 1')}
          title="Heading 1"
          aria-label="Heading 1"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Heading1 size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('## ', '', 'Heading 2')}
          title="Heading 2"
          aria-label="Heading 2"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Heading2 size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('### ', '', 'Heading 3')}
          title="Heading 3"
          aria-label="Heading 3"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Heading3 size={15} />
        </button>

        <div className="w-[1px] h-4 bg-white/10 mx-1 shrink-0" />

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('`', '`', 'code')}
          title="Inline Code"
          aria-label="Inline Code"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Code size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('```javascript\n', '\n```', '// Paste code here')}
          title="Code Block"
          aria-label="Code Block"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <FileCode size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('- ', '', 'List item')}
          title="Bullet List"
          aria-label="Bullet List"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <List size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('1. ', '', 'Numbered item')}
          title="Numbered List"
          aria-label="Numbered List"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <ListOrdered size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('- [ ] ', '', 'Task item')}
          title="Checklist / Task"
          aria-label="Checklist"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <CheckSquare size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('> ', '', 'Quote text')}
          title="Blockquote"
          aria-label="Blockquote"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Quote size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('\n| Column 1 | Column 2 |\n| :--- | :--- |\n| Data 1 | Data 2 |\n', '', '')}
          title="Table"
          aria-label="Table"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Table size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('[', '](https://example.com)', 'Link label')}
          title="Insert Link"
          aria-label="Insert Link"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <LinkIcon size={15} />
        </button>

        <button
          type="button"
          onMouseDown={handleMouseDown}
          onClick={() => onInsertFormat('\n---\n', '', '')}
          title="Horizontal Rule"
          aria-label="Horizontal Rule"
          className="p-1.5 rounded-md hover:bg-slate-800 active:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer shrink-0"
        >
          <Minus size={15} />
        </button>
      </div>

      {/* Right controls: View modes and actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Copy content */}
        <button
          type="button"
          onClick={onCopyContent}
          title="Copy markdown text"
          aria-label="Copy markdown text"
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors cursor-pointer border ${
            isCopied
              ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
              : 'bg-[#161e2e] hover:bg-[#1f2b42] text-slate-300 hover:text-white border-white/8'
          }`}
        >
          {isCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>

        {/* Export Markdown */}
        <button
          type="button"
          onClick={onExportMarkdown}
          title="Export current page as Markdown (.md)"
          className="px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-[#161e2e] hover:bg-[#1f2b42] rounded-md border border-white/8 transition-colors cursor-pointer"
        >
          .MD
        </button>

        {/* Download Standalone Single-File HTML */}
        {onExportHtml && (
          <button
            type="button"
            onClick={onExportHtml}
            title="Download standalone single-file HTML app (.html)"
            className="px-2.5 py-1 text-[11px] font-medium text-indigo-300 hover:text-white bg-indigo-950/40 hover:bg-indigo-900/60 rounded-md border border-indigo-500/30 transition-colors cursor-pointer"
          >
            .HTML
          </button>
        )}

        {/* View mode segmented switcher */}
        <div className="flex items-center bg-[#161e2e] p-0.5 rounded-md border border-white/8">
          <button
            type="button"
            onClick={() => onChangeViewMode('edit')}
            title="Editor only"
            aria-label="Editor only view"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all cursor-pointer ${
              viewMode === 'edit'
                ? 'bg-indigo-600 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Edit3 size={13} />
            <span>Write</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode('split')}
            title="Split view (Editor and Live Preview)"
            aria-label="Split view"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all cursor-pointer ${
              viewMode === 'split'
                ? 'bg-indigo-600 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns2 size={13} />
            <span>Split</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode('preview')}
            title="Preview only"
            aria-label="Preview only view"
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-all cursor-pointer ${
              viewMode === 'preview'
                ? 'bg-indigo-600 text-white font-medium shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye size={13} />
            <span>Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
