import React, { useMemo, useRef, useEffect } from 'react';
import { renderMarkdownToHtml, replaceArrows } from '../utils/markdown';

interface MarkdownPreviewProps {
  content: string;
  title?: string;
  onContentChange?: (newContent: string) => void;
}

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({
  content,
  title,
  onContentChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => {
    return renderMarkdownToHtml(content);
  }, [content]);

  // Attach fallback copy buttons to any standalone <pre> blocks not wrapped in .code-wrapper
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const preElements = container.querySelectorAll('pre');
    preElements.forEach((pre) => {
      // If parent is a .code-wrapper that already has .code-copy-btn, skip
      if (pre.closest('.code-wrapper')?.querySelector('.code-copy-btn')) return;
      if (pre.querySelector('.code-copy-btn')) return;

      const codeElement = pre.querySelector('code');
      const codeText = codeElement ? codeElement.innerText : pre.innerText;

      const button = document.createElement('button');
      button.className =
        'code-copy-btn absolute top-2 right-2 px-2.5 py-1 text-[11px] font-mono text-slate-400 bg-slate-800/90 hover:bg-slate-700 hover:text-slate-100 rounded border border-white/10 transition-colors cursor-pointer flex items-center gap-1 active:scale-95 shadow-xs';
      button.innerText = 'Copy';
      button.type = 'button';
      button.setAttribute('data-code', encodeURIComponent(codeText));
      button.setAttribute('aria-label', 'Copy code snippet');

      pre.style.position = 'relative';
      pre.appendChild(button);
    });
  }, [html]);

  // Click delegation for interactive task lists (checkboxes) and copy buttons
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // Handle Copy button in code blocks
    const copyBtn = target.closest('.code-copy-btn') as HTMLButtonElement | null;
    if (copyBtn) {
      e.stopPropagation();
      let codeToCopy = '';
      const encoded = copyBtn.getAttribute('data-code');
      if (encoded) {
        codeToCopy = decodeURIComponent(encoded);
      } else {
        const pre = copyBtn.closest('.code-wrapper')?.querySelector('pre') || copyBtn.closest('pre');
        codeToCopy = pre?.querySelector('code')?.innerText || pre?.innerText || '';
      }

      const fallbackCopy = (text: string) => {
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
        } catch (err) {
          console.warn('Fallback copy failed', err);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(codeToCopy).catch(() => fallbackCopy(codeToCopy));
      } else {
        fallbackCopy(codeToCopy);
      }
      const originalText = copyBtn.innerText;
      copyBtn.innerText = 'Copied!';
      copyBtn.classList.add('text-emerald-400', 'border-emerald-500/40');

      setTimeout(() => {
        copyBtn.innerText = originalText;
        copyBtn.classList.remove('text-emerald-400', 'border-emerald-500/40');
      }, 1600);
      return;
    }

    // Handle Task Checkbox toggle
    if (target && target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'checkbox') {
      const checkbox = target as HTMLInputElement;
      const isChecked = checkbox.checked;

      const container = containerRef.current;
      if (!container) return;
      const allCheckboxes = Array.from(container.querySelectorAll('input[type="checkbox"]'));
      const index = allCheckboxes.indexOf(checkbox);

      if (index !== -1 && onContentChange) {
        let taskIndex = 0;
        const updated = content.replace(/(- \[(?: |x|X)\])/g, (match) => {
          if (taskIndex === index) {
            taskIndex++;
            return isChecked ? '- [x]' : '- [ ]';
          }
          taskIndex++;
          return match;
        });
        onContentChange(updated);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className="p-6 md:p-8 markdown-body min-h-full pb-32"
    >
      {/* Page Title at top of preview in both Split and Whole Preview */}
      {title && title.trim() && (
        <div className="preview-page-header pb-3 mb-6 border-b border-white/10">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 m-0 p-0 border-none">
            {replaceArrows(title)}
          </h1>
        </div>
      )}
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <div className="py-16 text-center text-slate-500">
          <p className="text-sm font-medium">Empty document</p>
          <p className="text-xs opacity-75 mt-1">Start typing in the editor to see rendered preview</p>
        </div>
      )}
    </div>
  );
};
