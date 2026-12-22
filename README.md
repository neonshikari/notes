# Notes

A responsive Markdown and code-notes app built with React, TypeScript, and Vite.

## Features

- Multiple notes with search, pinning, title/date sorting, and automatic title detection
- Markdown editing with a synchronized split editor and live preview
- Edit-only and preview-only view modes
- Formatting toolbar for headings, emphasis, lists, tasks, code, links, tables, and blockquotes
- Syntax highlighting and copy controls for code blocks
- Dark, OLED, and sepia themes
- Browser-local persistence with manual save feedback
- Markdown (`.md`) export
- Self-contained HTML export for sharing or offline use

## Requirements

- Node.js 18 or newer
- npm or Bun

## Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking |
| `npm test` | Run the utility test suite |

## Data storage

Notes and preferences are stored in the browser's `localStorage`. Clearing site data removes saved notes, and notes are not synchronized across devices or browsers.

Use the export controls to download a note as Markdown or export all notes and preferences as a standalone HTML file.
