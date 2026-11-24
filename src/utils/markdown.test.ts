import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNoteStats, deriveTitleFromContent, filterNotes, renderMarkdownToHtml, formatLastSavedTime, sortNotes } from './markdown';
import { NotePage } from '../types';

test('calculateNoteStats returns zero for empty content', () => {
  const stats = calculateNoteStats('');
  assert.equal(stats.words, 0);
  assert.equal(stats.characters, 0);
  assert.equal(stats.lines, 0);
  assert.equal(stats.readingTimeMinutes, 0);
});

test('calculateNoteStats correctly counts words, chars, and lines', () => {
  const text = 'Line one with five words.\nLine two with four.';
  const stats = calculateNoteStats(text);
  assert.equal(stats.lines, 2);
  assert.equal(stats.words, 9);
  assert.equal(stats.characters, text.length);
  assert.equal(stats.readingTimeMinutes, 1);
});

test('deriveTitleFromContent strips markdown hashes and bullets', () => {
  assert.equal(deriveTitleFromContent('# Meeting Notes with Team'), 'Meeting Notes with Team');
  assert.equal(deriveTitleFromContent('### Architecture Review'), 'Architecture Review');
  assert.equal(deriveTitleFromContent('- Project Roadmap'), 'Project Roadmap');
  assert.equal(deriveTitleFromContent('1. First item on agenda'), 'First item on agenda');
  assert.equal(deriveTitleFromContent('> Important Quote'), 'Important Quote');
  assert.equal(deriveTitleFromContent('', 'Custom Fallback'), 'Custom Fallback');
});

test('renderMarkdownToHtml parses markdown headings including H4, bold, code, and links', () => {
  const markdown = '# Hello World\n\n#### Subheading Four\n\n**Bold text**, `inline code`, and [Documentation](https://example.com)';
  const html = renderMarkdownToHtml(markdown);
  assert.ok(html.includes('<h1>Hello World</h1>'));
  assert.ok(html.includes('<h4>Subheading Four</h4>'));
  assert.ok(!html.includes('####'));
  assert.ok(html.includes('<strong>Bold text</strong>'));
  assert.ok(html.includes('<code>inline code</code>'));
  assert.ok(html.includes('href="https://example.com"'));
});

test('filterNotes correctly searches in title and content', () => {
  const sampleNotes: NotePage[] = [
    {
      id: '1',
      title: 'Docker Deployment',
      content: 'Run docker compose up -d to launch the backend.',
      createdAt: 100,
      updatedAt: 100,
    },
    {
      id: '2',
      title: 'Grocery List',
      content: 'Apples, oranges, oat milk, coffee beans.',
      createdAt: 200,
      updatedAt: 200,
    },
  ];

  assert.equal(filterNotes(sampleNotes, 'docker').length, 1);
  assert.equal(filterNotes(sampleNotes, 'docker')[0].id, '1');
  assert.equal(filterNotes(sampleNotes, 'coffee').length, 1);
  assert.equal(filterNotes(sampleNotes, 'coffee')[0].id, '2');
  assert.equal(filterNotes(sampleNotes, 'nonexistent').length, 0);
  assert.equal(filterNotes(sampleNotes, '').length, 2);
});

test('formatLastSavedTime returns Just now or relative seconds', () => {
  assert.equal(formatLastSavedTime(null), 'Never saved');
  const now = 1700000000000;
  assert.equal(formatLastSavedTime(now - 2000, now), 'Just now');
  assert.equal(formatLastSavedTime(now - 25000, now), '25s ago');
});

test('renderMarkdownToHtml highlights code tokens and provides copy button', () => {
  const codeMarkdown = '```python\ndef calculate_sum(a, b):\n    # Add numbers\n    return a + b\n```';
  const html = renderMarkdownToHtml(codeMarkdown);
  assert.ok(html.includes('code-wrapper'));
  assert.ok(html.includes('code-copy-btn'));
  assert.ok(html.includes('token keyword'));
  assert.ok(html.includes('token function'));
  assert.ok(html.includes('token comment'));
});

test('sortNotes sorts correctly by creation date (desc and asc)', () => {
  const notes: NotePage[] = [
    { id: '1', title: 'Beta', content: '', createdAt: 1000, updatedAt: 1000 },
    { id: '2', title: 'Alpha', content: '', createdAt: 3000, updatedAt: 3000 },
    { id: '3', title: 'Gamma', content: '', createdAt: 2000, updatedAt: 2000 },
  ];

  // Descending creation date (newest first)
  const desc = sortNotes(notes, 'createdAt', 'desc');
  assert.deepEqual(desc.map((n) => n.id), ['2', '3', '1']);

  // Ascending creation date (oldest first)
  const asc = sortNotes(notes, 'createdAt', 'asc');
  assert.deepEqual(asc.map((n) => n.id), ['1', '3', '2']);
});

test('sortNotes sorts correctly by name (asc and desc)', () => {
  const notes: NotePage[] = [
    { id: '1', title: 'Zebra Design', content: '', createdAt: 1000, updatedAt: 1000 },
    { id: '2', title: 'Apple Notes', content: '', createdAt: 2000, updatedAt: 2000 },
    { id: '3', title: 'banana Bread', content: '', createdAt: 3000, updatedAt: 3000 },
  ];

  // Ascending (A-Z, case-insensitive)
  const asc = sortNotes(notes, 'title', 'asc');
  assert.deepEqual(asc.map((n) => n.id), ['2', '3', '1']);

  // Descending (Z-A)
  const desc = sortNotes(notes, 'title', 'desc');
  assert.deepEqual(desc.map((n) => n.id), ['1', '3', '2']);
});

test('calculateNoteStats handles 500KB text quickly and accurately', () => {
  const line = 'Word1 word2 word3 word4 word5.\n';
  const bigText = line.repeat(16_000); // ~496 KB
  const start = performance.now();
  const stats = calculateNoteStats(bigText);
  const elapsed = performance.now() - start;

  assert.equal(stats.characters, bigText.length);
  assert.equal(stats.lines, 16_001);
  assert.equal(stats.words, 80_000);
  assert.ok(elapsed < 250, `Expected < 250ms, got ${elapsed}ms`);
});

test('sliceMarkdownForPreview slices cleanly at newline and closes open code fences', async () => {
  const { sliceMarkdownForPreview } = await import('./markdown');
  const openFenceDoc = '# Intro\n\n```js\n' + 'const x = 1;\n'.repeat(300) + '```\n';
  const sliced = sliceMarkdownForPreview(openFenceDoc, 500);
  assert.equal(sliced.isTruncated, true);
  assert.ok(sliced.text.endsWith('\n```'), 'Unclosed fence must be closed cleanly');
  assert.equal(sliced.totalChars, openFenceDoc.length);
});

test('renderMarkdownToHtml safely renders huge code blocks and long minified lines without freezing', () => {
  const hugeMinified = '```javascript\n' + 'const a=1;'.repeat(6000) + '\n```';
  const start = performance.now();
  const html = renderMarkdownToHtml(hugeMinified);
  const elapsed = performance.now() - start;

  assert.ok(html.includes('code-wrapper'));
  assert.ok(html.includes('const a=1;'));
  assert.ok(!html.includes('data-code="'), 'Huge code blocks omit bloated data-code attribute');
  assert.ok(elapsed < 500, `Expected < 500ms for huge code block, got ${elapsed}ms`);
});



