<h1 align="center">
  🌍 Timezone Converter
</h1>

<p align="center">
  A lightweight, beautiful menubar app for working across the world — without the mental math.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Electron-33-47848F?logo=electron&logoColor=white" alt="Electron 33" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite 5" />
  <a href="https://github.com/YOUR_USERNAME/timezone-converter/pulls"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" /></a>
</p>

<p align="center">
  <strong>macOS · Windows · Open Source</strong>
</p>

---

## ✨ Features

- **🖥️ Lives in your menubar** — click the tray icon to open or dismiss, stays out of your way until you need it
- **🕐 Multiple timezones at a glance** — large, readable times displayed side-by-side for all your zones
- **⏱️ Draggable time ruler** — scrub forward or backward in time in 15-minute increments to plan meetings and calls across zones
- **📋 Click-to-copy** — click any time to instantly copy it to your clipboard (e.g. `"Eastern: 10:15 AM"`)
- **🔍 City search** — add any city or region via the `+` button with a fast, fuzzy search
- **✕ Remove zones** — hover over any zone and click `✕` to remove it
- **↕️ Drag to reorder** — grab the grip handle on hover to drag zones into your preferred order
- **🟢 Color-coded status dots** — at-a-glance availability: Business hours (green), Overtime (yellow), Personal time (red), Sleeping (gray)
- **🎨 Customizable legend** — click any dot in the legend footer to rename the category and choose a custom color from a color picker or preset swatches
- **🌓 24-hour clock toggle** — switch between 12h and 24h display
- **🌙 System light/dark mode** — automatically matches your OS appearance
- **💾 Persistent settings** — all zones, order, colors, and preferences survive restarts

**Default timezones:** Eastern · Central · Mountain · Pacific · India

---

## 📸 Screenshots

<p align="center">
  <img src="resources/screenshots/app.png" alt="Timezone Converter app screenshot" width="420" />
</p>

<p align="center">
  <img src="resources/screenshots/linkedin-banner.png" alt="Timezone Converter banner" width="600" />
</p>

---

## 🚀 Installation

### Download (Recommended)

Head to the [Releases](https://github.com/YOUR_USERNAME/timezone-converter/releases) page and download the latest build for your platform:

| Platform | File |
|----------|------|
| macOS (Apple Silicon) | `Timezone.Converter-mac-arm64.dmg` |
| macOS (Intel) | `Timezone.Converter-mac-x64.dmg` |
| Windows | `Timezone.Converter-win-setup.exe` |

### First Launch on macOS

> ⚠️ The app is currently **unsigned**. macOS may block it on first launch.

**Option A — Right-click method:**
Right-click the app in Applications → **Open** → confirm in the dialog.

**Option B — Terminal (clears the quarantine flag):**
```bash
xattr -cr "/Applications/Timezone Converter.app"
```

After that, the app launches normally every time.

---

## 🛠️ Development

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- npm 9+

### Setup

```bash
git clone https://github.com/YOUR_USERNAME/timezone-converter.git
cd timezone-converter
npm install
```

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the app in development mode (hot reload) |
| `npm run build` | Build renderer + main process |
| `npm run dist:mac` | Build macOS DMG (arm64 + x64 universal) |
| `npm run dist:win` | Build Windows NSIS installer |

The built artifacts land in the `release/` directory.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Shell | [Electron 33](https://www.electronjs.org/) |
| UI | [React 18](https://react.dev/) |
| Build | [Vite 5](https://vitejs.dev/) + [electron-vite](https://electron-vite.org/) |
| Persistence | [electron-store](https://github.com/sindresorhus/electron-store) |
| Time | [Luxon](https://moment.github.io/luxon/) |

---

## 🗂️ Project Structure

```
timezone-converter/
├── src/
│   ├── main/           # Electron main process (tray, window management)
│   ├── preload/        # Preload script (context bridge)
│   └── renderer/       # React app (UI)
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       └── timezones.js
├── resources/          # App icons (AppIcon.icns, tray-icon.png)
├── release/            # Build output (gitignored)
└── electron.vite.config.js
```

---

## 🎯 Usage

1. **Launch** — the app appears in your menu bar. Click the clock icon to toggle the panel.
2. **Add a timezone** — click the `+` button and type a city name (e.g. "London", "Tokyo", "Chicago").
3. **Scrub time** — drag the ruler at the top left or right to move forward/backward in 15-minute steps and see what time it'll be across all your zones.
4. **Copy a time** — click on any displayed time to copy it to your clipboard, ready to paste into Slack, email, or a calendar invite.
5. **Reorder** — hover a zone row, grab the `⠿` handle, and drag it to where you want it.
6. **Remove** — hover a zone row and click `✕` to remove it.
7. **Customize colors** — click any colored dot in the legend at the bottom to rename the category or change its color.
8. **Toggle 24h** — click the clock toggle in the header to switch between 12h and 24h format.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. **Fork** the repository
2. **Create a branch** — `git checkout -b feat/your-feature-name`
3. **Commit your changes** — `git commit -m 'feat: add some feature'`
4. **Push to your branch** — `git push origin feat/your-feature-name`
5. **Open a Pull Request**

Please keep PRs focused and include a clear description of what changed and why. Bug fixes are always welcome — no PR is too small.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ☕ and mild timezone-induced frustration by <a href="https://github.com/YOUR_USERNAME">Atul Singh</a> @ <a href="https://cloudoxia.com">Cloudoxia Technologies</a>
  <br />
  If this saves you even one "wait, is it AM or PM there?" — give it a ⭐
</p>
