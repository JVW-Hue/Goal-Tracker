# Goal Tracker

A lightweight, local-first goal tracking web app with no dependencies — just open and go.

---

## Features

- **Dashboard** — overview of total, completed, in-progress, and overdue goals with a progress bar
- **Create / Edit / Delete** — full goal management via a simple modal form
- **Progress Tracking** — slider from 0–100%; auto-sets to completed at 100%
- **Categories** — Personal, Career, Health, Finance, Education, Hobbies, Other (color-coded)
- **Priority** — Low / Medium / High with visual indicators
- **Due Dates** — shows days remaining or overdue warnings
- **Tags** — add custom tags to any goal
- **Filters** — filter by category, status, or sort order
- **Local Storage** — all data is saved in your browser automatically
- **Responsive** — works on desktop, tablet, and mobile
- **Keyboard Shortcuts** — `N` to create a goal, `Esc` to close the modal

---

## How to Install

This app requires **no installation**. It's a static website that runs entirely in your browser.

### Option 1: Double-click the file
1. Navigate to the `Goal Tracker` folder
2. Double-click `index.html`
3. The app opens in your default browser

### Option 2: Open from within a browser
1. Open Chrome, Firefox, Edge, or any browser
2. Press `Ctrl + O`
3. Navigate to and select `index.html`

> **Note:** Your data is saved in the browser's local storage. If you clear your browser data, your goals will be deleted.

---

## How to Use

### Dashboard Tab
| Section | What it shows |
|---------|---------------|
| **Stats cards** | Total goals, completed, in-progress, and overdue counts |
| **Overall Progress** | Average completion percentage across all goals |
| **By Category** | Number of goals per category |
| **Upcoming Deadlines** | Next 5 goals due, with overdue/soon indicators |

### My Goals Tab
- **Filter** by category or status using the dropdowns
- **Sort** by newest, oldest, deadline, or progress
- **Click any goal card** to edit or delete it

### Creating a Goal
1. Click **+ New Goal** (or press `N`)
2. Fill in the name (required) and other fields
3. Slide the progress bar to set completion
4. Type a tag and press **Enter** to add tags
5. Click **Save Goal**

### Goal Statuses
- **Not Started** — goal created but work hasn't begun
- **In Progress** — actively working on it
- **Completed** — done (auto-set when progress hits 100%)

---

## File Structure

```
Goal Tracker/
  index.html   — page structure and markup
  styles.css   — styling and responsive layout
  app.js       — all logic (CRUD, filters, storage, dashboard)
```

---

## Browser Support

Works in any modern browser: Chrome, Firefox, Edge, Safari.
