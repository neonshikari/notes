import { marked } from 'marked';
import DOMPurify from 'dompurify';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-jsx.js';
import 'prismjs/components/prism-tsx.js';
import 'prismjs/components/prism-python.js';
import 'prismjs/components/prism-sql.js';
import 'prismjs/components/prism-json.js';
import 'prismjs/components/prism-bash.js';
import 'prismjs/components/prism-markdown.js';
import 'prismjs/components/prism-yaml.js';
import 'prismjs/components/prism-c.js';
import 'prismjs/components/prism-cpp.js';
import 'prismjs/components/prism-rust.js';
import 'prismjs/components/prism-go.js';
import 'prismjs/components/prism-java.js';
import { NotePage, NoteStats, SortField, SortOrder } from '../types';

// Common language aliases for Markdown code blocks
const LANG_ALIASES: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  ts: 'typescript',
  jsx: 'jsx',
  tsx: 'tsx',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  bash: 'bash',
  yml: 'yaml',
  html: 'markup',
  xml: 'markup',
  svg: 'markup',
  md: 'markdown',
  golang: 'go',
  rs: 'rust',
};

export function replaceArrows(text: string): string {
  if (!text) return '';
  return String(text)
    .replace(/\$\s*\\rightarrow\s*\$/g, '→')
    .replace(/\$\s*\\to\s*\$/g, '→')
    .replace(/\\rightarrow\b/g, '→')
    .replace(/\\to\b/g, '→')
    .replace(/\$\s*\\leftarrow\s*\$/g, '←')
    .replace(/\\leftarrow\b/g, '←')
    .replace(/\$\s*\\leftrightarrow\s*\$/g, '↔')
    .replace(/\\leftrightarrow\b/g, '↔')
    .replace(/\$\s*\\Rightarrow\s*\$/g, '⇒')
    .replace(/\\Rightarrow\b/g, '⇒')
    .replace(/\$\s*\\Leftarrow\s*\$/g, '⇐')
    .replace(/\\Leftarrow\b/g, '⇐')
    .replace(/\$\s*\\Leftrightarrow\s*\$/g, '⇔')
    .replace(/\\Leftrightarrow\b/g, '⇔')
    .replace(/\$\s*\\uparrow\s*\$/g, '↑')
    .replace(/\\uparrow\b/g, '↑')
    .replace(/\$\s*\\downarrow\s*\$/g, '↓')
    .replace(/\\downarrow\b/g, '↓')
    .replace(/&amp;(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
    .replace(/&amp;(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔')
    .replace(/&(r|l|h)arr;/gi, (m, dir) => dir.toLowerCase() === 'r' ? '→' : dir.toLowerCase() === 'l' ? '←' : '↔')
    .replace(/&(r|l|h)Arr;/g, (m, dir) => dir === 'r' ? '⇒' : dir === 'l' ? '⇐' : '⇔')
    .replace(/<-->|<->|&lt;--&gt;|&lt;-&gt;/g, '↔')
    .replace(/<==>|<=>|&lt;==&gt;|&lt;=&gt;/g, '⇔')
    .replace(/-->|--&gt;/g, '→')
    .replace(/==>|==&gt;/g, '⇒')
    .replace(/<--|&lt;--/g, '←')
    .replace(/(^|\s)(?:->|-&gt;)(\s|$)/g, '$1→$2')
    .replace(/(^|\s)(?:<-|&lt;-)(\s|$)/g, '$1←$2')
    .replace(/(^|\s)(?:=>|=&gt;)(\s|$)/g, '$1⇒$2');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Configure marked options and code block syntax highlighting
marked.setOptions({
  gfm: true,
  breaks: true,
});

marked.use({
  renderer: {
    text({ text }: { text: string }) {
      return replaceArrows(text);
    },
    checkbox({ checked }: { checked: boolean }) {
      return `<input type="checkbox" ${checked ? 'checked' : ''} class="task-checkbox cursor-pointer mr-2 align-middle">`;
    },
    link({ href, title, text }: { href: string; title?: string | null; text: string }) {
      const cleanHref = href || '#';
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      return `<a href="${cleanHref}" target="_blank" rel="noopener noreferrer"${titleAttr}>${text}</a>`;
    },
    code({ text, lang }: { text: string; lang?: string }) {
      const cleanLang = (lang || '').trim().toLowerCase();
      const resolvedLang = LANG_ALIASES[cleanLang] || cleanLang;
      let highlightedCode = '';

      if (resolvedLang && Prism.languages[resolvedLang]) {
        try {
          highlightedCode = Prism.highlight(text, Prism.languages[resolvedLang], resolvedLang);
        } catch {
          highlightedCode = escapeHtml(text);
        }
      } else {
        highlightedCode = escapeHtml(text);
      }

      const displayLang = cleanLang || 'code';
      const encodedCode = encodeURIComponent(text);

      return `<div class="code-wrapper relative group my-4 rounded-lg overflow-hidden border border-white/10 bg-[#090d16] shadow-sm">
  <div class="code-header flex items-center justify-between px-3.5 py-1.5 bg-[#121826] border-b border-white/10 text-xs text-slate-400 select-none">
    <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-400">${displayLang}</span>
    <button class="code-copy-btn px-2.5 py-0.5 text-[11px] font-mono text-slate-400 hover:text-slate-100 bg-white/5 hover:bg-white/10 rounded transition-colors cursor-pointer border border-white/10 flex items-center gap-1 active:scale-95" data-code="${encodedCode}" type="button" aria-label="Copy code">Copy</button>
  </div>
  <pre class="p-4 overflow-x-auto m-0 bg-transparent text-[13.5px] leading-relaxed"><code class="language-${resolvedLang || 'plaintext'} font-mono">${highlightedCode}</code></pre>
</div>`;
    },
  },
});

/**
 * Calculates words, characters, lines, and estimated reading time.
 */
export function calculateNoteStats(content: string): NoteStats {
  if (!content || !content.trim()) {
    return {
      words: 0,
      characters: 0,
      lines: 0,
      readingTimeMinutes: 0,
    };
  }

  const lines = content.split(/\r\n|\r|\n/).length;
  const characters = content.length;
  // Match word characters, unicode words, or code tokens
  const wordsArray = content.trim().match(/\S+/g);
  const words = wordsArray ? wordsArray.length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 200));

  return {
    words,
    characters,
    lines,
    readingTimeMinutes,
  };
}

/**
 * Derives a clean default title from the first heading or first line of content.
 */
export function deriveTitleFromContent(content: string, fallback: string = 'Untitled Note'): string {
  if (!content || !content.trim()) return fallback;

  const lines = content.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Strip leading markdown hashes or bullet symbols
    const clean = trimmed
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-*+]\s+/, '')
      .replace(/^\d+\.\s+/, '')
      .replace(/^>\s+/, '')
      .trim();
    if (clean.length > 0) {
      return clean.slice(0, 50);
    }
  }

  return fallback;
}

/**
 * Renders Markdown string to sanitized HTML string.
 */
export function renderMarkdownToHtml(markdown: string): string {
  if (!markdown) return '';
  const rawHtml = marked.parse(markdown) as string;

  // If running in browser where window exists, sanitize with DOMPurify
  if (typeof window !== 'undefined') {
    return DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ['target', 'rel', 'class', 'id', 'align', 'checked', 'disabled', 'type', 'src', 'alt', 'title', 'data-code', 'aria-label', 'style'],
      ADD_TAGS: [
        'button', 'input', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 
        'del', 'hr', 'blockquote', 'code', 'pre', 'mark', 
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
        'figure', 'figcaption', 'img', 'span', 'div', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em'
      ],
    });
  }

  // Node/test environment fallback
  return rawHtml;
}

/**
 * Filter notes by query (searches title and content).
 */
export function filterNotes(notes: NotePage[], query: string): NotePage[] {
  if (!query || !query.trim()) return notes;
  const q = query.toLowerCase().trim();

  return notes.filter(
    (note) =>
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q)
  );
}

/**
 * Sorts note pages by creation date or name (title), with configurable ascending or descending order.
 */
export function sortNotes(
  notes: NotePage[],
  field: SortField = 'createdAt',
  order: SortOrder = 'desc'
): NotePage[] {
  return [...notes].sort((a, b) => {
    if (field === 'title') {
      const titleA = (a.title || '').trim().toLowerCase();
      const titleB = (b.title || '').trim().toLowerCase();
      const comparison = titleA.localeCompare(titleB);
      return order === 'asc' ? comparison : -comparison;
    } else {
      // 'createdAt'
      const timeA = a.createdAt || 0;
      const timeB = b.createdAt || 0;
      return order === 'asc' ? timeA - timeB : timeB - timeA;
    }
  });
}

/**
 * Formats a saved timestamp cleanly (e.g. "Just now", "7:45:00 PM")
 */
export function formatLastSavedTime(timestamp: number | null, referenceTime: number = Date.now()): string {
  if (!timestamp) return 'Never saved';
  const diffSeconds = Math.max(0, Math.floor((referenceTime - timestamp) / 1000));
  if (diffSeconds < 5) return 'Just now';
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}


/**
 * Seed notes for initial state.
 */
export const INITIAL_PAGES: NotePage[] = [
  {
    id: 'welcome-guide',
    title: 'Welcome Note',
    content: `# Welcome Note

Type or paste text, markdown, or code here.

\`\`\`typescript
function calculateTotal(items: number[]): number {
  return items.reduce((acc, curr) => acc + curr, 0);
}
\`\`\`

- [x] Auto-expanding text area
- [x] Markdown & code syntax
- [x] Instant manual save button
`,
    createdAt: Date.now() - 3600000 * 2,
    updatedAt: Date.now() - 1800000,
    isPinned: true,
  },
  {
    id: 'quick-scratchpad',
    title: 'Code Scratchpad',
    content: `# Code Scratchpad

\`\`\`sql
SELECT id, title, created_at 
FROM notes 
ORDER BY created_at DESC;
\`\`\`
`,
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 4,
    isPinned: false,
  },
];
