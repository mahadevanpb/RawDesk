<div align="center">

```
  ██████╗  █████╗ ██╗    ██╗██████╗ ███████╗███████╗██╗  ██╗
  ██╔══██╗██╔══██╗██║    ██║██╔══██╗██╔════╝██╔════╝██║ ██╔╝
  ██████╔╝███████║██║ █╗ ██║██║  ██║█████╗  ███████╗█████╔╝ 
  ██╔══██╗██╔══██║██║███╗██║██║  ██║██╔══╝  ╚════██║██╔═██╗ 
  ██║  ██║██║  ██║╚███╔███╔╝██████╔╝███████╗███████║██║  ██╗
  ╚═╝  ╚═╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═╝
```

### `INDUSTRIAL DESKTOP OS // PERSONAL COMMAND STATION`

[![Version](https://img.shields.io/badge/VERSION-2.0.0-black?style=for-the-badge&logoColor=black&labelColor=ffe600)](https://github.com/)
[![React](https://img.shields.io/badge/REACT-19.2-black?style=for-the-badge&logo=react&logoColor=61DAFB&labelColor=0f0e17)](https://react.dev)
[![Vite](https://img.shields.io/badge/VITE-5.4-black?style=for-the-badge&logo=vite&logoColor=yellow&labelColor=646CFF)](https://vitejs.dev)
[![Electron](https://img.shields.io/badge/ELECTRON-44.4-black?style=for-the-badge&logo=electron&logoColor=white&labelColor=47848F)](https://www.electronjs.org)
[![Zero Cloud](https://img.shields.io/badge/ZERO_CLOUD-100%25_LOCAL-black?style=for-the-badge&labelColor=74ee15)](https://github.com/)
[![License](https://img.shields.io/badge/LICENSE-MIT-black?style=for-the-badge&labelColor=ff5252)](LICENSE)

<br/>

> **"Your goals. Your controls. One dashboard."**  
> *A tactile, neo-brutalist desktop command center engineered for developers, creators, and thinkers who demand zero cognitive clutter, local-first privacy, and immediate focus.*

</div>

---

## ⚡ MISSION MANIFESTO

Modern workflows are fractured across dozens of browser tabs, cloud notifications, and tracking scripts. **RawDesk** strips away the superfluous and restores visceral, high-focus productivity:

- **🔒 100% Local & Zero Cloud:** No signups. No subscriptions. No telemetry. All tasks, timers, and configurations live on your local machine.
- **🧱 Neo-Brutalist & Tactile:** High-contrast borders, bold geometry, physical tactile feedback, and retro industrial aesthetics.
- **🖥️ Dual Engine Delivery:** Runs both in any modern browser via Vite and as a standalone Windows desktop app via Electron.
- **🧩 Dynamic Bento Grid:** Toggle, reorder, and configure widgets dynamically via the built-in Widget Matrix modal.

---

## 📸 LIVE SYSTEM PREVIEW

### 1. Main Industrial Command Station (`BRUTAL INDUSTRIAL`)
The primary mission dashboard equipped with integrated custom titlebar controls, live digital chronometer, rapid launcher, directive tasks, and the Pomodoro chrono station.

<div align="center">
  <img src="docs/screenshots/rawdesk-dashboard-hero.png" alt="RawDesk Manila Brutal Industrial Dashboard" width="960" style="border: 4px solid #000; box-shadow: 8px 8px 0px #000;" />
</div>

<br/>

### 2. Multi-Aesthetic Color Matrix (`CYBERPUNK NEON`)
RawDesk ships with four built-in high-contrast color palettes designed for late-night deep work sessions.

<div align="center">
  <img src="docs/screenshots/rawdesk-theme-cyberpunk.png" alt="RawDesk Cyberpunk Neon Theme" width="960" style="border: 4px solid #000; box-shadow: 8px 8px 0px #000;" />
</div>

---

## 🛠️ CORE SUBSYSTEMS & MODULES

| Subsystem | Identifier | Key Capabilities |
| :--- | :--- | :--- |
| **Command Launchpad** | `LAUNCHPAD` | Instant execution shortcuts for dev tools (Antigravity IDE, Claude, ChatGPT, VS Code, Notion, Figma, Linear, Terminal) with custom URL links. |
| **Task Manifest** | `DIRECTIVES` | Priority directive checklist (`CRITICAL`, `STANDARD`, `LOW PRIO`) with inline editing, quick completion toggle, and active/completed filters. |
| **Chrono Focus Station V2** | `CHRONO` | Precision Pomodoro engine with 25m focus sprints, 5m rests, 15m deep resets, free-tracking stopwatch, cycle counters, and logged session archives. |
| **Widget Matrix** | `MATRIX` | Dynamic visual arranger modal allowing reordering and toggling visibility of any dashboard module. |
| **Audio Station & Noise** | `AUDIO_SYS` | Embedded YouTube Music player, live Lofi Girl stream player, volume controls, and Windows system media controller integration. |
| **Photo Reel Vision Frame** | `VISION` | Grayscale-to-color hover reel for personal goals and inspiration, supporting local photo directory scanning with native file dialogs. |
| **Desk Calendar** | `CHRONO_CAL` | High-contrast monthly date matrix with quick sync to today's date and active day highlights. |

---

### 3. Dynamic Widget Matrix Modal
Reorder or disable any widget block on the fly to tailor the station to your exact workflow requirements.

<div align="center">
  <img src="docs/screenshots/rawdesk-widget-matrix.png" alt="RawDesk Widget Matrix Modal" width="760" style="border: 4px solid #000; box-shadow: 8px 8px 0px #000;" />
</div>

<br/>

### 4. Audio Engine & Visual Goal Reel
Stream low-fi audio for flow state sessions and pin your personal mission boards with ISO 400 aesthetic framing.

<div align="center">
  <img src="docs/screenshots/rawdesk-widgets-detail.png" alt="RawDesk Audio & Calendar Widgets" width="960" style="border: 4px solid #000; box-shadow: 8px 8px 0px #000;" />
</div>

---

## 🎨 COLOR SCHEMES

Select from 4 distinct colorways via the top-bar **COLOR MATRIX** picker:

1. **`BRUTAL INDUSTRIAL`** (Default): Manila paper (`#f4ebd9`), deep black (`#000000`), caution yellow (`#ffe600`), and signal red (`#ff5252`).
2. **`CYBERPUNK NEON`**: Midnight abyss (`#0f0e17`), electric white, cyan (`#4deeea`), and hot magenta.
3. **`TOXIC LAB`**: Phosphor green (`#74ee15`), muted biohazard darks (`#1b2a1e`), and high-vis alerts.
4. **`CAD BLUEPRINT`**: Precision drafting blueprint blue (`#0f2b5c`), technical grids, and stark white geometry.

---

## 🏗️ SYSTEM ARCHITECTURE & TECH STACK

```
┌────────────────────────────────────────────────────────┐
│                   RAWDESK APPLICATION                  │
├────────────────────────────────────────────────────────┤
│  UI Layer          React 19 • Tailwind CSS 3 • Lucide  │
│  State & Cache     LocalStorage Hooks (Zero Cloud)     │
│  Build System      Vite 5 (HMR & Sub-Second Assembly)  │
│  Desktop Runtime   Electron 44.4 (Chromium + Node IPC) │
│  Hardware / Media  PowerShell Windows Media Controller │
│  Distributable     NSIS Installer + Portable Win64 Exe │
└────────────────────────────────────────────────────────┘
```

- **Runtime:** Node.js 18+
- **Frontend Core:** React 19, Tailwind CSS 3, Lucide React Icons
- **Desktop Wrapper:** Electron 44, electron-builder
- **Media Controls:** Windows Media Integration via PowerShell script IPC
- **Build Pipeline:** Vite 5 with React SWC/Babel fast refresh

---

## 🚀 GETTING STARTED

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- `npm` or `pnpm`

### Installation

Clone the repository and install dependencies:

```bash
# Clone the repository
git clone https://github.com/<YOUR_USERNAME>/RawDesk.git

# Navigate into project root
cd RawDesk

# Install dependencies
npm install
```

---

## 💻 RUNNING THE APPLICATION

### 1. Web Development Mode (Vite)
Launches the web version with Hot Module Replacement (HMR) at `http://localhost:5173`:

```bash
npm run dev
```

### 2. Desktop Mode (Electron Dev)
Launches RawDesk in a dedicated borderless Electron desktop window with custom system titlebar controls:

```bash
npm run electron:dev
```

---

## 📦 COMPILING & PACKAGING RELEASES

RawDesk is pre-configured with `electron-builder` to produce optimized Windows installers and portable executables.

### Build NSIS Desktop Installer
Creates an interactive Windows installer (`RawDesk Setup.exe`) with desktop shortcuts and uninstaller:

```bash
npm run dist:installer
```

### Build Standalone Portable Binary
Generates a zero-install single `.exe` that runs directly from flash drives or anywhere on your system:

```bash
npm run dist:win
```

*Output binaries are created in the `dist-release/` directory.*

---

## 📁 REPOSITORY STRUCTURE

```
RawDesk/
├── build/                 # Desktop branding assets (icon.ico, installerSidebars)
├── docs/
│   └── screenshots/       # Live application screenshots for documentation
├── public/
│   ├── brand-toolkit.html # Complete Brand Identity & Design System Guide
│   ├── favicon.svg        # Application branding vectors
│   └── icon.png           # Master icon graphic
├── src/
│   ├── assets/            # Static image assets and icons
│   ├── components/        # Neo-brutalist UI widgets & modals
│   │   ├── AppShortcutsWidget.jsx  # Rapid launchpad
│   │   ├── AudioPlayerWidget.jsx   # Media & noise controller
│   │   ├── CalendarWidget.jsx      # Desk calendar matrix
│   │   ├── Header.jsx              # System clock & operator ID
│   │   ├── LandingPage.jsx         # Interactive presentation page
│   │   ├── PhotoWidget.jsx         # Vision reel & local folder intake
│   │   ├── TimerWidget.jsx         # Pomodoro chrono station
│   │   ├── TodoWidget.jsx          # Directives manifest
│   │   └── WidgetMatrixModal.jsx   # Widget arrangement modal
│   ├── hooks/             # LocalStorage state persistence hooks
│   ├── utils/             # Time formatting and chronometer helpers
│   ├── App.jsx            # Main desktop application coordinator
│   └── main.jsx           # React DOM bootstrapping root
├── electron-main.cjs      # Electron main process & IPC handlers
├── electron-preload.js    # Secure preload bridge
├── media-controller.ps1   # Windows media playback IPC script
├── tailwind.config.js     # Custom industrial themes & brutalist utilities
├── vite.config.js         # Vite configuration
└── package.json           # Scripts and dependencies
```

---

## 🔒 SECURITY & PRIVACY SPECIFICATIONS

- **Zero Remote Calls:** No analytics, crash reporting, telemetry, or remote telemetry pings.
- **Local Persistence:** All tasks, timer history, and configurations are stored solely in your local browser storage (`localStorage`) or local filesystem.
- **Sandboxed Electron IPC:** Context-isolated preload bridge exposing strictly defined window controls and local directory selectors.

---

## 📄 LICENSE

This project is licensed under the [MIT License](LICENSE). Built for high-velocity builders and independent creators.

<div align="center">
  <sub>RAWDESK // SYSTEM BUILD WIN64 // OPERATIONAL 100%</sub>
</div>
