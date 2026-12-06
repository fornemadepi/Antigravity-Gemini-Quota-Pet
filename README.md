<div align="center">

<img src="docs/images/hero-banner-en.png" alt="Antigravity Gemini Quota Pet Banner" width="100%" />

<br />

# ✦ Antigravity Gemini Quota Pet

**Gemini 桌宠 · Antigravity 桌宠 | A Cute Heterochromia Gemini Catgirl Desktop Pet & MCP Sidebar Plugin for Google Antigravity**  
Real-time **5-Hour Rolling Quota**, **Weekly Quota**, **Live Task Lifecycle Sync** & **Wall-Clinging Edge-Peek** · Runs as both a **Transparent Windows Desktop Pet（桌面悬浮宠）** and a **Native Antigravity Sidebar Plugin（侧边栏插件）**

<p align="center">
  <a href="https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet/tree/zh-CN" title="点击切换为简体中文">
    <img src="docs/images/lang-toggle-en.png" alt="Switch Language to 简体中文" height="40" />
  </a>
</p>

[![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=flat-square&logo=windows)](https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet)
[![Host](https://img.shields.io/badge/For-Google%20Antigravity-7C4DFF?style=flat-square&logo=google)](https://antigravity.google)
[![Runtime](https://img.shields.io/badge/Runtime-Electron%20%2B%20Node.js%2020%2B-47848F?style=flat-square&logo=electron)](https://www.electronjs.org/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local%20Zero%20Telemetry-10B981?style=flat-square)](#-privacy--security)
[![License: MIT](https://img.shields.io/badge/Code%20License-MIT-F59E0B?style=flat-square)](LICENSE)

</div>

---

## ⚡ Quickest Way to Get It (Copy & Paste to Antigravity!)

You don't even need to open a terminal manually — **simply copy the prompt below and send it directly to Google Antigravity to get the plugin automatically:**

```text
Please clone https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet.git, run `npm install` and `npm run install:plugin`, and set up the Gemini Quota Pet plugin and desktop launcher for me.
```

Once installed, click the **`+` menu in the top-right Auxiliary Pane → `Gemini 桌宠`** inside Antigravity (or double-click `启动桌宠(无黑框).vbs` for the standalone transparent Windows desktop pet)!

---

## 🆕 What's New in v2.0 · Major Companion & Interaction Upgrade

<p align="center">
  <img src="docs/images/updates-whiteboard-en.png" alt="v2.0 Companion & Interaction Upgrade Overview" width="100%" />
</p>

### 1. 🫣 Dedicated Wall-Clinging Edge-Peek & Floating Quota Ring
- **Zero-Obstruction Side-Bezel Clinging**: Drag the catgirl to the left or right edge of your monitor and release (or right-click → **`🫣 一键贴边歪头探头收纳`**). She switches to her dedicated wall-clinging peek artwork (`gemini-peek.png`) — gripping the screen edge with both tiny paws and tilting her head out curiously without awkwardly slicing off standing legs, automatically mirrored on left/right monitors.
- **Always-Readable Compact Circular Quota Ring**: While tucked into the edge (thought bubble hidden for zero code obstruction), a high-contrast dark-violet **circular quota ring** floats right above her head showing your live remaining percentage (auto-shifts to amber/red when low, plus a red `!` dot if a task just finished).
- **Flicker-Free Hover Pop-Out**: Hovering either her peeking head or the quota ring smoothly expands her full body and thought bubble; moving away retracts smoothly after a `620ms` debounce with zero hover-oscillation flicker.

### 2. 🔔 Real-Time Task Lifecycle Sync & Unread `!` Completion Alert
- **Live Local Transcript Parsing (`2s` Incremental Tail)**: Reads `update_focus` summaries and active `tool_calls` directly from local `transcript.jsonl` files (100% offline, zero extra API calls) to distinguish **Thinking**, **Reading Files**, **Editing Code**, **Running Commands**, **Subagent Collaboration**, **Waiting for Input (`ask_question`)**, and **Completed**.
- **3-Circle Orbiting Spinner & Smooth `300ms` Vertical Ticker**: A floating status capsule on top of the thought bubble animates 3 hollow violet circles (`3.6s` orbit, `2.4s` breathing cycle) alongside smooth vertical text transitions and a multi-session counter badge (`2`, `3`…) when multiple conversations run in parallel.
- **Smart Subagent Filtering (`invoke_subagent`-Safe)**: Subagents still count accurately toward your 5-hour/weekly quota, but are **automatically filtered out from completion alerts** so background helper agents never falsely trigger main-task completion notifications.
- **Impossible-to-Miss `!` Badge + Silent Companion Work Poses**: While Antigravity works, the catgirl periodically plays **silent** companion poses (`magic` / `wink` / `pat`) without interrupting manual clicks or dragging. Once your main turn genuinely finishes, she plays a gentle 3-note chime, wobbles an amber-coral **`!`** unread badge (cleared on click or next user prompt), and celebrates. Synced across both the **Desktop Pet** and **Antigravity Side Pane**.

### 3. 🎬 Fullscreen Video / PPT / Game Smart Yield
- **Zero-Overhead Foreground Fullscreen Watcher**: Runs a single lightweight background watcher (`~0%` CPU) that detects true borderless fullscreen apps covering the pet's monitor (fullscreen Bilibili/YouTube videos, PowerPoint slide shows, fullscreen games) while **never hiding on normal maximized editors**.
- **Silent Hide & Focus-Safe Restore**: Automatically hides to the system tray and mutes automatic chimes during fullscreen playback (deferred completion alerts never steal focus), then restores cleanly via `showInactive()` the moment you exit fullscreen.

### 4. ✨ Studio-Grade Pure-Ink Cutout (All 9 Poses)
- Every sprite undergoes full-resolution **5px outer-ring enclosed pocket removal** (clearing trapped white slits inside hair buns, wavy curls, and tail loops while strictly protecting eye highlights, cat-ear fluff, and white ruffles) + **Pure-Ink Color Decontamination** + **Premultiplied `RGBa` Lanczos downscaling**, ensuring razor-sharp dark lineart with **zero 1px white fringe** on any dark or colored wallpaper.

---

## 🌟 Overview

In **Google Antigravity**, model usage is governed by **5-Hour Rolling Sprint Quotas** and **7-Day Weekly Quotas**. Opening `Settings → Models` repeatedly breaks coding flow and makes it hard to tell at a glance how much quota a complex multi-step agent turn just consumed — or whether a long agent run has finished while you're reading docs.

**Antigravity Gemini Quota Pet** brings an interactive **Gemini-personified heterochromia catgirl** right to your desktop and sidebar:

<table>
<tr>
<td width="36%" align="center">
  <img src="docs/images/desktop-live-demo.png" alt="Live Transparent Desktop Floating Pet on Windows" height="270" />
  <br />
  <sub><b>Frameless Transparent Desktop Pet on Windows</b><br />(Pixel-accurate mouse click-through — never blocks your editor)</sub>
</td>
<td width="64%" align="center">
  <img src="assets/character-sheet.jpg" alt="Gemini Personified Catgirl Character Sheet" height="270" />
  <br />
  <sub><b>Gemini Catgirl Character Turnaround Sheet</b><br />(Pink/Amber Heterochromia · 4-Point Gemini Star Hairpin · Nebula Tail)</sub>
</td>
</tr>
</table>

---

## ✨ Core Features

### 1. 🫧 Comic Thought Bubble · 4-in-1 Interactive Cards

Left-click the comic thought bubble to cycle smoothly through 4 live information & dialogue cards:

<p align="center">
  <img src="docs/images/bubble-cards-showcase-en.png" alt="4-in-1 Interactive Thought Bubble Cards" width="100%" />
</p>

- **① Dual Quota Overview (Default)**: Smooth rolling hero digits showing your **5-Hour Remaining Quota %** and compact reset countdown, paired with a bottom indigo pill badge for **Weekly Remaining Quota %** (primary/secondary metrics can be swapped anytime).
- **② Per-Turn Usage Popup (Auto-Pop)**: Incrementally tails local Antigravity conversation transcripts and **automatically pops up a cost bubble** right after each agent turn updates.
- **③ Dual Progress Bars & Runway Forecast**: Displays health-colored `5H` & `Weekly` bars, today's total tokens, and an active burn-rate runway forecast (`~Xh Ym left`).
- **④ Dynamic Gemini Starlight Quotes**: Context-aware cheerful lines, low-quota reminders, and late-night care messages based on your current quota level and local time.

---

### 2. 🎭 9-Pose Sprite Gallery · 5-Zone Anatomical Actions & Live2D WebGL Head-Pat

<p align="center">
  <img src="docs/images/actions-whiteboard-en.png" alt="All 9 Pure-Ink Cutout Poses and 5-Zone Anatomical Interactions" width="100%" />
</p>

| Interactive Zone / Gesture | Trigger | Pose & Physical Animation |
| :--- | :--- | :--- |
| **Zone 1 · Top of Head / Cat Ears** | Click (`relY < 0.28`) or rub cursor left-right across head | **Live2D-Style WebGL1 `16×24` Mesh Head-Pat (`pat`)**: Gently rocks **only her head (`±3.4°`)** around the neck pivot while keeping body, hands, skirt & shoes completely stationary + pink petting arc & warm purr chime |
| **Zone 2 · Face / Heterochromia Eyes** | Click (`0.28 ≤ relY < 0.48`) | **Playful Idol Wink (`wink`)**: Lively side-step hop into V-sign wink pose + sparkling starlight flashes & idol arpeggio |
| **Zone 3 · Fluffy Curved Cat Tail** | Click (`charX > 0.68`) | **Startled Tail-Poke (`tail`)**: Cute vertical hop (`dangling` `'o'` face) → shy blush wiggle (`pat`) + exclusive shy quote bubble |
| **Zone 4 · Chest Star Crystal / Torso** | Click (`0.48 ≤ relY < 0.73`) | **Gemini Star Magic (`magic`)**: Zero-gravity levitation + dynamic shrinking ground shadow + rotating Canvas 2D astral magic circle & orbiting 4-point stars |
| **Zone 5 · Legs / Slouch Socks / Shoes** | Click (`relY ≥ 0.73`) | **Parabolic Cheer Jump (`jump`)**: 4-phase anticipation crouch → high airborne cheer (`happy`) → soft landing cushion + floor shockwave ripple |
| **Hold & Drag Anywhere** | Drag (`> 5px`) | **60fps Damped Pendulum Physics (`drag` → `land`)**: Switches to `dangling` sprite pivoted near her collar, swinging with horizontal mouse velocity + tiny mid-air leg kicks and squishy landing rebound |
| **Rapid-Poke Combo (4+ clicks)** | 4 clicks within `2.1s` | **Dizzy Stomp Protest (`tantrum`)**: Spinning dizzy star halo above head + rapid foot-stomping protest quote |
| **Screen Left / Right Edge Dock** | Drag to screen bezel or Right-Click toggle | **Wall-Clinging Edge-Peek (`peek`)**: Dedicated wall-gripping pose + floating dark-violet circular quota ring |

- **Pixel-Accurate Alpha Click-Through & Zero Top White Bar**: Offscreen canvas alpha hit-testing lets clicks pass straight through transparent pixels to underlying windows, while Win32 native region clipping (`setShape`) completely eliminates Windows 11 DWM inactive caption artifacts.
- **Zero-Asset Web Audio SFX**: Synthesizes 9 distinct crisp chimes & sound effects via `Web Audio API` (zero external audio files required; supports volume & mute).

---

## 🧠 Hybrid 3-in-1 Quota Engine

```mermaid
flowchart LR
    A["~/.gemini/antigravity/brain<br/>Incremental JSONL Tail (2s)"] --> D["QuotaEngine<br/>Quota + Task Lifecycle Core"]
    B["🎯 One-Click Calibration<br/>Official % + Reset Timer Anchor"] --> D
    C["🔌 agy CLI statusLine<br/>Official quota JSON Bridge"] --> D
    D --> E["⚡ 5-Hour & Weekly % + Reset"]
    D --> F["🔔 Live Task Sync & ! Alert"]
    D --> G["💬 Per-Turn Cost Bubble"]
```

1. **Zero-Config Rolling Window**: Immediately reads token metadata & live task states from `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl` via incremental byte offsets (`< 2ms` per poll).
2. **One-Click Official % Calibration (Recommended)**: Open the Settings & Calibration panel (`Right-Click → 🎯 打开额度校准与设置面板`) and enter your current percentages and reset timers from `Antigravity → Settings → Models` once. Subsequent turns deduct proportionally in real time, and **once the countdown hits `0`, the window automatically refills to `100%` for the next cycle!**
3. **`agy` CLI Auto-Bridge**: Includes `scripts/agy-statusline-bridge.js` — configure `/statusline` once in Antigravity CLI to automatically stream official `quota` JSON snapshots straight to the pet.

---

## 🚀 Manual Installation & Launch

### Prerequisites
- **OS**: Windows 10 / 11 (macOS / Linux also supported via `npm start`)
- **Runtime**: **[Node.js](https://nodejs.org/) 20+** (Node.js 22 / 24 LTS recommended)

```powershell
git clone https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet.git
cd Antigravity-Gemini-Quota-Pet
npm install
```

| Mode | How to Launch | Best For |
| :--- | :--- | :--- |
| **A. Silent Desktop Floating Pet (Recommended)** | Double-click **`启动桌宠(无黑框).vbs`** (no console window; create a shortcut in `shell:startup` for auto-start) | Always-on-top desktop companion, edge-peek dock, or fullscreen smart yield |
| **B. Auto-Setup Batch / CLI** | Double-click **`启动桌宠.bat`** or run `npm start` | First-time auto dependency check or terminal launch |
| **C. Native Antigravity Sidebar Plugin** | Double-click **`安装Antigravity侧边栏插件.bat`** or run `npm run install:plugin` | Open inside Antigravity (`+` menu → `Gemini 桌宠`) + 1-click button to pop out the desktop pet |

---

## 🔒 Privacy & Security

- **100% Local, Zero Telemetry**: Makes zero network requests to external analytics or third-party servers.
- **Read-Only Local Metadata**: Reads only token counts, model IDs, tool names, and status summaries from local transcripts — never reads or transmits private conversation text, API keys, cookies, or OAuth credentials.

---

## 💖 Acknowledgments

This project stands on the shoulders of the open-source community. Sincere thanks to the creators, maintainers, and contributors who inspired its design:

- 🐋 **DeepSeek Balance Whale Widget**: Huge thanks to **月匠 ([@MeteorNOX](https://github.com/MeteorNOX))** for creating and open-sourcing **[MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget)**, which inspired the comic thought bubble, per-turn consumption popup, squishy interaction, and edge-snapping mirror flip.
- 🐉 **Codex Bailong Desktop Pet**: Special thanks to **[@Wunsch2048](https://github.com/Wunsch2048)** (and upstream **[jingh12312-rgb/bailong-desktop-pet](https://github.com/jingh12312-rgb/bailong-desktop-pet)**) for **[Wunsch2048/codex-bailong-desktop-pet](https://github.com/Wunsch2048/codex-bailong-desktop-pet)**, which inspired our v2.0 real-time task lifecycle sync, 3-circle working spinner, subagent-filtered completion alerts, wall-clinging edge-peek with floating circular quota ring, and fullscreen smart yield.
- 🖥️ **Desktop Port & Cross-Platform Pioneers**: **[@Yang-huai406](https://github.com/Yang-huai406)** for maintaining the standalone Codex desktop port **[Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public)** and pioneering window-following & calibration designs; **[@1llysviel](https://github.com/1llysviel)** for contributing the upstream macOS floating window adaptation (PR [#128](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget/pull/128)).
- 🛠️ **Upstream Code & PR Contributors**: **[@ELFsay](https://github.com/ELFsay)**, **[@Jy-EggRoll](https://github.com/Jy-EggRoll)**, **[@ztzpro](https://github.com/ztzpro)**, **[@under-the-ocean](https://github.com/under-the-ocean)**, **[@21253soursweetlemon](https://github.com/21253soursweetlemon)**, **[@fangbm](https://github.com/fangbm)**, **[@xiaolinnnnnnn](https://github.com/xiaolinnnnnnn)**.
- 🤝 **Upstream Community Bug Hunters, Testers & Supporters**: Special thanks to **[@yybai25](https://github.com/yybai25)**, **[@0Sakura721](https://github.com/0Sakura721)**, **[@VaeKaras](https://github.com/VaeKaras)**, **[@MengLs1620](https://github.com/MengLs1620)**, Bilibili user **「星丶白羽莲」**, and all the enthusiastic **QQ group members and community users**!

---

## 📄 License & Disclaimer

- **Code & Documentation**: Licensed under the **[MIT License](LICENSE)**.
- **Character Art & Visual Assets**: Provided *as-is* solely for running and displaying this companion widget (not covered under MIT code relicensing). See **[PROVENANCE.md](PROVENANCE.md)** for details.

> **⚠️ Hobby Project Disclaimer**  
> This project was created purely out of personal interest and enthusiasm by the author together with **Google Antigravity** (non-commercial fan/hobby creation). If there is any copyright infringement or any other inappropriate content or behavior, please contact the author via [GitHub Issues](https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet/issues) and we will promptly rectify or remove the relevant content.  
> *（本项目由本人和 Antigravity 完全凭借个人兴趣而创立。如有侵权和其他不当行为，请通过 Issue 联系作者进行整改和删除。）*
