# TaskFlow – Collaborative Sprint & Kanban Workspace

A browser-based Kanban board (To Do, In Progress, Done) built with vanilla HTML, CSS and JavaScript. Tasks persist in `localStorage`.

**Live demo:** _add your GitHub Pages / Netlify link here_
**Screenshot:** _add a screenshot or GIF here (e.g. `![TaskFlow](screenshot.png)`)_

## Features
- Three-column board with live task counts
- Add tasks with title, priority and due date (empty titles rejected)
- Move tasks left/right, delete with confirmation, double-click a title to edit
- Colour-coded priority labels (CSS variables) and overdue highlighting
- Saves to `localStorage`, survives refresh
- Import 5 sample tasks from JSONPlaceholder, with loading and error states
- Live search and priority filter, Clear board button
- Drag-and-drop between columns with column highlight
- Keyboard-friendly move buttons and visible focus styles
- Responsive: columns stack under 700px
- Progress bar showing % of tasks done

## Run locally
Open `index.html` in a browser. No build step or dependencies.

## Deploy
Push to GitHub, then Settings → Pages → deploy from the `main` branch root.
