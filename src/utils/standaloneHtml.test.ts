import test from 'node:test';
import assert from 'node:assert/strict';
import { getStandaloneHtml } from './standaloneHtml';

test('getStandaloneHtml generates standalone HTML containing parser with clean tokens', () => {
  const html = getStandaloneHtml([
    {
      id: 'test-1',
      title: 'Structured Note',
      content: '#### Heading 4\n\nHere is `const my_var = 1;` with code.\n\n| Col A | Col B |\n| --- | --- |\n| 1 | 2 |',
      createdAt: 1000,
      updatedAt: 1000,
      isPinned: false,
    },
  ]);

  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('Structured Note'));
  // Ensure token delimiters don't collide with markdown italics
  assert.ok(html.includes('«BLOCKCODE'));
  assert.ok(html.includes('«INLINECODE'));
  assert.ok(!html.includes('%%%INLINE_CODE_'));
  assert.ok(!html.includes('%%%FENCED_CODE_'));
  assert.ok(html.includes('highlightCodeLetters'));
  assert.ok(html.includes('#ff7b72'));
  assert.ok(html.includes('#7ee787'));
});

test('getStandaloneHtml embedded scripts have 0 syntax errors and valid function handlers', () => {
  const html = getStandaloneHtml();
  const scriptMatches = [...html.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)];
  
  assert.ok(scriptMatches.length >= 2, 'Should have embedded data script and logic script');
  
  // Script 1 is the main application logic
  const logicScript = scriptMatches[1][1];
  
  assert.doesNotThrow(() => {
    new Function(logicScript);
  }, 'Standalone script must compile with 0 syntax errors');
  
  assert.doesNotThrow(() => {
    new Function(logicScript);
  }, 'Standalone script must compile with 0 syntax errors');

  // Verify key interactive button functions are present
  assert.ok(logicScript.includes('function fmt('), 'Should contain fmt for toolbar');
  assert.ok(logicScript.includes('function copyNoteText('), 'Should contain copyNoteText');
  assert.ok(logicScript.includes('function copyCodeSnippet('), 'Should contain copyCodeSnippet');
  assert.ok(logicScript.includes('function saveNote('), 'Should contain saveNote');
  assert.ok(logicScript.includes('function setSort('), 'Should contain setSort for sorting');
  assert.ok(logicScript.includes('function getSortedNotes('), 'Should contain getSortedNotes');
  assert.ok(logicScript.includes('function generateUpdatedSelfHtml('), 'Should contain generateUpdatedSelfHtml');
  assert.ok(logicScript.includes('function saveToStorage('), 'Should persist to storage');
});

test('getStandaloneHtml embeds all note pages directly inside html data script', () => {
  const multiPages = [
    { id: 'page-1', title: 'Page One', content: '# Heading 1', createdAt: 100, updatedAt: 100, isPinned: false },
    { id: 'page-2', title: 'Page Two', content: '# Heading 2', createdAt: 200, updatedAt: 200, isPinned: true },
    { id: 'page-3', title: 'Page Three', content: '# Heading 3', createdAt: 300, updatedAt: 300, isPinned: false },
  ];
  const html = getStandaloneHtml(multiPages);
  
  assert.ok(html.includes('Page One'));
  assert.ok(html.includes('Page Two'));
  assert.ok(html.includes('Page Three'));
  assert.ok(html.includes('embedded-notes-data'));
  
  const match = html.match(/<script id="embedded-notes-data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'embedded-notes-data tag must exist');
  const parsed = JSON.parse(match[1]);
  const notesArray = Array.isArray(parsed) ? parsed : parsed.notes;
  assert.equal(notesArray.length, 3, 'Must contain all 3 pages');
  assert.equal(notesArray[1].title, 'Page Two');
});

test('getStandaloneHtml handles 0 pages (empty list) gracefully without errors', () => {
  const html = getStandaloneHtml([], '', 'createdAt', 'desc', 'dark');
  assert.ok(html.includes('0 pages'));
  
  const scriptMatches = [...html.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)];
  const logicScript = scriptMatches[1][1];
  assert.doesNotThrow(() => {
    new Function(logicScript);
  }, 'Standalone script must compile with 0 syntax errors');
});

test('parseMarkdownToStructuredHtml renders code blocks, tables, checklists, and headings in standalone script', () => {
  const html = getStandaloneHtml();
  const scriptMatches = [...html.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)];
  const logicScript = scriptMatches[1][1];
  
  // Extract and run parseMarkdownToStructuredHtml in an isolated Function
  const startIdx = logicScript.indexOf('function parseMarkdownToStructuredHtml(text) {');
  const endIdx = logicScript.indexOf('\n    function toggleTaskCheckbox');
  assert.ok(startIdx !== -1 && endIdx !== -1, 'parseMarkdownToStructuredHtml must exist in logicScript');
  
  const fnBody = logicScript.slice(startIdx, endIdx);
  const parseFn = new Function('text', fnBody + '\nreturn parseMarkdownToStructuredHtml(text);');
  
  const testMarkdown = `# Header 1
## Header 2
\`\`\`javascript
function calculateSum(a, b) {
  return a + b;
}
\`\`\`
- [ ] Incomplete task
- [x] Complete task
| Column A | Column B |
| :--- | :---: |
| 100 | 200 |
> Blockquote text
**Bold** and *Italic* and ~~Strikethrough~~ and [Link](https://google.com)`;

  const parsedOutput = parseFn(testMarkdown);
  assert.ok(parsedOutput.includes('<h1>Header 1</h1>'));
  assert.ok(parsedOutput.includes('<h2>Header 2</h2>'));
  assert.ok(parsedOutput.includes('class="code-wrapper"'));
  assert.ok(parsedOutput.includes('class="code-badge">javascript</span>'));
  assert.ok(parsedOutput.includes('copyCodeSnippet(this)'));
  assert.ok(parsedOutput.includes('task-list'));
  assert.ok(parsedOutput.includes('type="checkbox"'));
  assert.ok(parsedOutput.includes('md-table'));
  assert.ok(parsedOutput.includes('<th style="text-align:left">Column A</th>'));
  assert.ok(parsedOutput.includes('<th style="text-align:center">Column B</th>'));
  assert.ok(parsedOutput.includes('md-quote'));
  assert.ok(parsedOutput.includes('<strong>Bold</strong>'));
  assert.ok(parsedOutput.includes('<em>Italic</em>'));
  assert.ok(parsedOutput.includes('<del>Strikethrough</del>'));
  assert.ok(parsedOutput.includes('href="https://google.com"'));
});

test('getStandaloneHtml includes #preview-title and flex-shrink: 0 for scrollable write pane', () => {
  const html = getStandaloneHtml();
  assert.ok(html.includes('id="preview-title"'), 'Must contain #preview-title in DOM');
  assert.ok(html.includes('#preview-title {'), 'Must contain #preview-title CSS');
  assert.ok(html.includes('flex-shrink: 0;'), 'Must have flex-shrink: 0 to ensure write pane scrolls properly');
  assert.ok(html.includes("document.getElementById('preview-title')"), 'Must update preview-title DOM element in script');
});

test('getStandaloneHtml logic handles Date and Name sorting separately without cross-mutating', () => {
  const html = getStandaloneHtml();
  assert.ok(html.includes('let dateOrder'), 'Must define separate dateOrder');
  assert.ok(html.includes('let nameOrder'), 'Must define separate nameOrder');
  assert.ok(html.includes("field === 'createdAt'"), 'Must handle createdAt separately in setSort');
  assert.ok(html.includes("field === 'title'"), 'Must handle title separately in setSort');
  assert.ok(html.includes("dateDir.innerText = dateOrder === 'desc' ? '↓' : '↑'"), 'dateDir must only depend on dateOrder');
  assert.ok(html.includes("nameDir.innerText = nameOrder === 'asc' ? 'A-Z' : 'Z-A'"), 'nameDir must only depend on nameOrder');
});

test('getStandaloneHtml includes persistent in-place file saving for Chrome, Edge, and Firefox', () => {
  const html = getStandaloneHtml();
  assert.ok(html.includes('id="file-link-status"'), 'Must contain file-link-status element');
  assert.ok(html.includes('id="save-guide-modal"'), 'Must contain save-guide-modal element');
  assert.ok(html.includes('openIdb'), 'Must define openIdb for IndexedDB handle storage');
  assert.ok(html.includes('storeHandleInDb'), 'Must define storeHandleInDb to persist file handles across sessions');
  assert.ok(html.includes('verifyHandlePermission'), 'Must define verifyHandlePermission');
  assert.ok(html.includes('linkOrOpenFile'), 'Must define linkOrOpenFile');
  assert.ok(html.includes('fileHandle.createWritable()'), 'Must use createWritable to save directly into the file in place');
});

test('getStandaloneHtml includes mobile drawer and toggle handlers', () => {
  const html = getStandaloneHtml();
  assert.ok(html.includes('id="mobile-menu-btn"'), 'Must contain mobile-menu-btn element');
  assert.ok(html.includes('id="sidebar-backdrop"'), 'Must contain sidebar-backdrop element');
  assert.ok(html.includes('toggleMobileSidebar'), 'Must include toggleMobileSidebar function');
  assert.ok(html.includes('closeMobileSidebar'), 'Must include closeMobileSidebar function');
  assert.ok(html.includes('@media (max-width: 768px)'), 'Must include responsive media query for mobile viewport');
});

test('parseMarkdownToStructuredHtml never infinite-loops on pipe lines, empty tasks, or huge pastes', () => {
  const html = getStandaloneHtml();
  const scriptMatches = [...html.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)];
  const logicScript = scriptMatches[1][1];

  const startIdx = logicScript.indexOf('function parseMarkdownToStructuredHtml(text) {');
  const endIdx = logicScript.indexOf('\n    function toggleTaskCheckbox');
  const fnBody = logicScript.slice(startIdx, endIdx);
  const parseFn = new Function('text', fnBody + '\nreturn parseMarkdownToStructuredHtml(text);');

  // Previously caused 100% deterministic infinite loops!
  const edgeCaseDoc = [
    '| standalone pipe line without table separator',
    '| another pipe line',
    '- [ ]',
    '- [x]',
    '- [ ] valid task with arrow $\\rightarrow$ done',
    '```js',
    'const unclosed = "hello world without closing quote',
    'const big = "' + 'x'.repeat(30000) + '";',
    '```',
    'A'.repeat(12000),
  ].join('\n');

  const start = performance.now();
  const out = parseFn(edgeCaseDoc);
  const elapsed = performance.now() - start;

  assert.ok(out.includes('standalone pipe line without table separator'));
  assert.ok(out.includes('task-list'));
  assert.ok(out.includes('→'));
  assert.ok(elapsed < 400, `Expected < 400ms, got ${elapsed}ms`);

  // Verify progressive chunking & debounce helpers exist in standalone script
  assert.ok(logicScript.includes('PREVIEW_CHUNK_CHARS'));
  assert.ok(logicScript.includes('schedulePreviewUpdate'));
  assert.ok(logicScript.includes('countLinesFast'));
  assert.ok(logicScript.includes('load-more-preview'));
});



