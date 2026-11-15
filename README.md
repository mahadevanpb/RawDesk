<div align="center">

<img src="public/icon.png" alt="RawDesk Logo" width="96" height="96" style="border-radius: 22px; box-shadow: 0 8px 24px rgba(0,0,0,0.12);" />

# RawDesk

### *The Minimalist Personal Dashboard & Command Center*

[![Version](https://img.shields.io/badge/version-3.0.0-0071e3?style=flat-square)](https://github.com/mahadevanpb/RawDesk/releases/tag/v3.0.0)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Electron](https://img.shields.io/badge/Electron-44.4-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org)
[![Privacy](https://img.shields.io/badge/privacy-100%25_local--first-34c759?style=flat-square)](https://github.com/mahadevanpb/RawDesk)
[![License](https://img.shields.io/badge/license-MIT-86868b?style=flat-square)](LICENSE)

<br/>

> **"Your goals. Your controls. One dashboard."**  
> *A clean, distraction-free workspace command center built for creators, coders, and thinkers. Engineered with an Apple-grade Cupertino frosted glass design, dynamic in-place grid customization, and 100% local-first privacy.*

[**Explore Live Demo**](https://mahadevanpb.github.io/RawDesk/) • [**Download Windows App**](https://github.com/mahadevanpb/RawDesk/releases/tag/v3.0.0) • [**View Technical Specs**](docs/rawdesk-v3-dimensional-drawing.html)

</div>

---

## ✨ Features at a Glance

- **🔒 100% Local-First & Zero Cloud:** No accounts. No tracking. No subscriptions. All tasks, memos, and timer archives persist exclusively on your local machine.
- **🪟 Apple Cupertino Design System:** Frosted glass cards (`backdrop-blur-xl`), subtle translucent borders, smooth typography, and refined rounded corners (`rounded-2xl`).
- **📝 Notes & Moodboard Canvas:** Multi-note workspace supporting rich text, checklists, and image attachments with live expansion.
- **📐 Dynamic In-Place Grid Resizer:** Resize widgets on the fly (`1x`, `2x`, `3x`, `Full`), reorder cards, and adjust columns with real-time gap auto-filling.
- **⏱️ Apple Watch-Style Focus Timer:** Pomodoro engine with circular ring progress, 25m focus sprints, short/long breaks, and session archive logs.
- **🎵 Music & Ambient Transport:** Windows system media player integration, volume controls, quick links for Spotify/YouTube Music, and built-in ambient sounds.
- **📱 One-Tap App Launchpad:** Instant launch triggers for developer IDEs, AI assistants, and productivity tools with custom URL/protocol support.
- **🌗 4 Refined Palettes:** Cupertino Light (`#f5f5f7`), Space Dark (`#000000`), Midnight Sequoia (`#080d1a`), and Titanium (`#18181a`).

---

## 📸 Interface Preview

### 1. Cupertino Light Dashboard
*The primary workspace view featuring the auto-hiding top bar, Apps Dock, Notes Canvas with moodboard attachments, Tasks, Focus Timer, and Music Player.*

<div align="center">
  <img src="docs/screenshots/rawdesk-v3-hero-light.png" alt="RawDesk v3 Cupertino Light Dashboard" width="960" style="border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.08);" />
</div>

<br/>

### 2. Space Dark Mode
*Ultra-clean OLED dark mode with deep black backdrops and subtle elevation.*

<div align="center">
  <img src="docs/screenshots/rawdesk-v3-dark-space.png" alt="RawDesk v3 Space Dark Dashboard" width="960" style="border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.3);" />
</div>

<br/>

### 3. Dynamic Grid Resizer & Free Move Mode
*Freely organize your dashboard: toggle column spans (`1x`, `2x`, `3x`, `Full`), move cards with one click, or scale grid columns from 1 to 6.*

<div align="center">
  <img src="docs/screenshots/rawdesk-v3-edit-mode.png" alt="RawDesk v3 Edit Mode Grid Resizer" width="960" style="border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.1);" />
</div>

<br/>

### 4. Rich Notes, Moodboards & Calendar
*Attach inspiration images, capture markdown memos, and track monthly schedules with zero friction.*

<div align="center">
  <img src="docs/screenshots/rawdesk-v3-notes-detail.png" alt="RawDesk v3 Notes and Vision Board" width="960" style="border-radius: 12px; box-shadow: 0 12px 32px rgba(0,0,0,0.08);" />
</div>

---

## 🧩 Core Widgets & Capabilities

| Module | Identifier | Key Highlights |
| :--- | :--- | :--- |
| **Apps Launchpad** | `shortcuts` | Rapid launch triggers for Antigravity IDE, Claude, ChatGPT, VS Code, Figma, Notion, Linear, and custom protocols. |
| **Notes Canvas** | `notes` | Multi-note tabs, rich formatting, image moodboard attachments with click-to-expand, and timestamped cards. |
| **Task Manifest** | `todo` | Apple Reminders aesthetic with priority badges (`High`, `Medium`, `Low`), inline edits, and filter tabs (`All`, `Active`, `Done`). |
| **Focus Timer** | `timer` | Circular progress ring, 25m sprint presets, 5m/15m breaks, free stopwatch, and session archive logs with custom labels. |
| **Music & Sounds** | `audio` | System media transport controls (track info, seek bar, play/pause), master volume slider, and ambient noise streams. |
| **Photos Canvas** | `photo` | Smooth slideshow memories with Ken Burns motion, local directory scanning, and wallpaper presentation. |
| **Calendar** | `calendar` | Minimalist monthly schedule matrix with active day highlight, date selection, and today sync. |

---

## 🎨 Theme Palette Tokens

Switch themes effortlessly from the top bar:

1. **Cupertino Light** (Default): Crisp `#f5f5f7` canvas, Apple Pacific Blue accents (`#0071e3`), and frosted card glass.
2. **Space Dark**: Deep `#000000` pitch canvas, dark translucent cards (`#1c1c1e`), and vibrant status indicators.
3. **Midnight Sequoia**: Subtle dark blue-slate `#080d1a` canvas with elegant oceanic depth.
4. **Titanium**: Technical metallic dark gray `#18181a` with muted subtext tokens.

---

## 🏗️ Architecture & Technology Stack

```
┌────────────────────────────────────────────────────────┐
│                   RAWDESK v3.0 ARCHITECTURE            │
├────────────────────────────────────────────────────────┤
│  Frontend Core      React 19 • Tailwind CSS 3 • Lucide │
│  Design System      Cupertino Frosted Glass (Blur-2xl) │
│  Layout Engine      Elastic Row-Filling Grid (1-6 Col) │
│  Storage Layer      LocalStorage Hooks (100% Offline)  │
│  Desktop Shell      Electron 44.4 (Frameless Window)   │
│  System Audio IPC   PowerShell Media Control Protocol  │
│  Distribution       Windows NSIS Setup & Portable Exe  │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- `npm` or `pnpm`

### Installation

```bash
# Clone the repository
git clone https://github.com/mahadevanpb/RawDesk.git

# Navigate into project root
cd RawDesk

# Install dependencies
npm install
```

---

## 💻 Running the Application

### 1. Web Development Server (Vite)
Runs the dashboard in your web browser with Hot Module Replacement (HMR) at `http://localhost:5173`:

```bash
npm run dev
```

### 2. Desktop Mode (Electron)
Runs RawDesk in a dedicated frameless desktop window with custom window controls and system media hooks:

```bash
npm run electron:dev
```

---

## 📦 Packaging Windows Releases

RawDesk includes `electron-builder` configurations for Windows distribution:

### Standalone Portable Binary (Zero Install)
Generates a single `.exe` file that runs directly from flash drives or anywhere on your system:

```bash
npm run dist:win
```
*Output: `dist-release/RawDesk 3.0.0.exe`*

### NSIS Desktop Installer
Creates a full Windows installer with desktop shortcuts, start menu integration, and uninstaller:

```bash
npm run dist:installer
```
*Output: `dist-release/RawDesk Setup 3.0.0.exe`*

---

## 🔒 Security & Privacy

- **Zero Network Telemetry:** No analytics, tracker pixels, or external API pings.
- **Local Isolation:** All task directives, notes, images, and timer history are stored exclusively in your browser's local storage or local filesystem.
- **Hardened Electron Preload:** Context-isolated preload bridge exposing strictly controlled window APIs and system directory selectors.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Built for high-velocity builders, creators, and thinkers.

<div align="center">
  <sub>RAWDESK v3.0.0 // CUPERTINO PERSONAL DASHBOARD // 100% OPERATIONAL</sub>
</div>
