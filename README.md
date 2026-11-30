<div align="center">

<img src="docs/images/hero-banner.png" alt="Antigravity Gemini Quota Pet Banner" width="100%" />

<br />

# ✦ Antigravity Gemini 额度桌宠 (Gemini Quota Pet)

**专为 Google Antigravity 打造的双子星异色瞳猫娘陪伴桌宠**  
实时监控 **剩余 5小时滚动额度**、**本周总额度**、**实时任务状态联动** 与 **专属贴边扒墙探头** · 支持 **Windows 独立透明悬浮窗 + Antigravity 侧边栏插件** 双形态运行

<p align="center">
  <a href="https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet" title="Click to switch to English">
    <img src="docs/images/lang-toggle-zh.png" alt="Switch Language to English" height="40" />
  </a>
</p>

[![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D6?style=flat-square&logo=windows)](https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet)
[![Host](https://img.shields.io/badge/For-Google%20Antigravity-7C4DFF?style=flat-square&logo=google)](https://antigravity.google)
[![Runtime](https://img.shields.io/badge/Runtime-Electron%20%2B%20Node.js%2020%2B-47848F?style=flat-square&logo=electron)](https://www.electronjs.org/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local%20Zero%20Telemetry-10B981?style=flat-square)](#-%E9%9A%90%E7%A7%81%E4%B8%8E%E5%AE%89%E5%85%A8%E8%AE%BE%E8%AE%A1)
[![License: MIT](https://img.shields.io/badge/Code%20License-MIT-F59E0B?style=flat-square)](LICENSE)

</div>

---

## ⚡ 最简获取方式（一句话复制给 Antigravity 自动安装！）

无需手动敲命令 —— **直接复制下面这段话发送给你的 Antigravity，即可自动获得插件与桌面悬浮宠：**

```text
请帮我克隆 https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet.git ，安装依赖并运行 npm run install:plugin ，为我安装好 Gemini 额度桌宠插件与桌面启动器。
```

Antigravity 执行完成后，点击界面右上角辅助栏的 **`+` 号菜单 → 选择「Gemini 桌宠」** 即可在侧边栏常驻打开，面板内还可一键弹出独立透明的 Windows 桌面猫娘悬浮窗！

---

## 🆕 v2.0 重磅更新内容详解

<p align="center">
  <img src="docs/images/updates-whiteboard-zh.png" alt="v2.0 智能陪伴与交互重磅升级总览" width="100%" />
</p>

### 1. 🫣 专属“扒边歪头探头”收纳模式 + 头顶黑紫精简环形额度圆标
- **贴边自然趴墙偷看（告别僵硬切脚）**：把猫娘拖到屏幕最左/最右边缘松手（或右键菜单点击 **「🫣 一键贴边歪头探头收纳」**），她会自动切换为专门绘制的 **`gemini-peek.png` 扒墙探头立绘**——两只小爪子扒在屏幕边框上、歪着小脑袋露出猫耳、星光发饰与异色瞳偷看，左右屏幕边缘自动水平镜像无缝齐平。
- **收起气泡也能一眼看清额度**：贴边收纳时自动隐藏大思想气泡，绝不遮挡代码编辑器；同时猫娘头顶常驻一个高对比**黑紫精简环形额度圆标**，实时显示当前 5 小时 / 周剩余百分比（低额度自动切换琥珀橙/警示红；若后台任务已完成，右上角会亮起轻晃的 `!` 小红点）。
- **丝滑探出与防抖缩回**：鼠标移到探头猫娘或环形圆标上时，瞬间以弹簧曲线展开完整全身与气泡；鼠标移开后经 `620ms` 智能防抖平滑缩回，彻底杜绝贴边悬停闪烁。

### 2. 🔔 实时任务状态联动 + 主/子会话过滤与 `!` 完成未读提醒
- **本地会话流实时追踪（`2 秒` 增量扫描）**：直接增量读取本机 `transcript.jsonl` 中的 `update_focus` 焦点摘要与 `tool_calls` 工具类型（100% 离线零额外请求），实时识别 **`思考分析`、`查阅文件`、`改代码中`、`跑命令`、`子智能体协作`、`等待你的确认选择`** 与 **`任务完成`** 全部状态。
- **三圆旋转呼吸指示灯 + `300ms` 垂直滚动状态栏**：思想气泡顶部新增状态胶囊，工作时显示三枚紫罗兰空心圆围绕中心公转（`3.6s` 一圈）并伴随 `2.4s` 呼吸扩缩；状态切换时旧文字向上滑出、新文字从下方平滑滚入，多会话并行时自动显示并行数量角标。
- **精准过滤子智能体（绝不误报完成）**：引擎自动识别并追踪 `invoke_subagent` 产出的子智能体会话 UUID——子智能体的 Token 消耗照常精确计入额度，但**绝不会冒充主对话弹出假完成提醒**。
- **不错过的 `!` 未读提醒 + 静音陪伴动作**：Antigravity 工作期间，猫娘每约 `13 秒` 在空闲边界播放**静音**施法/点头陪伴动作（绝不打断你的拖拽或手动戳点，也不会发出噪音打扰专注）；当主任务真正跑完时，立即播放轻柔三音和弦提示音、轻晃 **`!` 未读提醒角标** 并触发欢呼庆祝（点击气泡/猫娘或继续发送下一轮对话自动消掉角标）。**桌面悬浮窗与 Antigravity 侧边栏双端完全同步。**

### 3. 🎬 全屏视频 / PPT / 游戏自动静默让位
- **零进程开销前台全屏检测**：主进程维护单实例常驻轻量检测器（后台近乎 `0%` CPU），精准识别同显示器覆盖完整物理屏幕的无边框真全屏窗口（如浏览器全屏看 B 站/YouTube、放映 PPT、全屏游戏），而**普通最大化代码编辑器/文档窗口绝不误触发隐藏**。
- **静默让位与无焦点恢复**：进入全屏时自动静默隐藏到托盘并屏蔽自动音效（即使期间有任务跑完也绝不弹窗抢焦点），退出全屏瞬间通过 `showInactive()` 静默恢复原位。

### 4. ✨ 全部 9 套立绘纯线条无白边精修抠图（Pure-Ink Decontamination）
- 全部 9 套透明 PNG 立绘均经过原始高清分辨率下的 **±5px 跨抗锯齿环封闭孔洞清理**（彻底清除丸子头发圈细缝、脸侧卷发空隙与尾巴弯钩内的封闭白块，同时完整保护眼白高光、猫耳绒毛与裙摆花边）+ **3px 外边缘纯线条色彩净化** + **预乘 Alpha (`RGBa`) Lanczos 重采样**，无论深色编辑器还是绿草壁纸均呈现干净锐利的原生勾线，零 1px 白雾毛边。

---

## 🌟 项目简介

在 **Google Antigravity** 开发环境中，模型使用采用 **「5小时活跃滚动额度（5-Hour Rolling Quota）+ 7天周基准额度（Weekly Quota）」** 双池共享机制。在沉浸式写代码或切出去看文献时，频繁切回 `Settings → Models` 查额度或反复确认长任务是否跑完非常打断心流。

为此，本项目以 **Gemini 双子星拟人化异色瞳猫娘** 为主角，为你提供漫画思想泡泡、实时任务状态联动、每轮消耗提醒、多部位物理互动以及 **剩余 5小时 / 周额度** 全天候陪伴体验：

<table>
<tr>
<td width="36%" align="center">
  <img src="docs/images/desktop-live-demo.png" alt="Windows 桌面透明实机运行效果" height="270" />
  <br />
  <sub><b>Windows 桌面透明无边框实机悬浮效果</b><br />（像素级透明鼠标穿透，绝不遮挡底层编辑器点击）</sub>
</td>
<td width="64%" align="center">
  <img src="assets/character-sheet.jpg" alt="Gemini 双子星拟人化猫娘角色设定三视图" height="270" />
  <br />
  <sub><b>Gemini 异色瞳猫娘角色设定三视图</b><br />（粉金异色双瞳 · 四芒双子星发饰 · 渐变星云猫尾）</sub>
</td>
</tr>
</table>

---

## ✨ 核心功能亮点

### 1. 🫧 漫画思想气泡 · 四合一卡片无缝切换

采用经典的**白底深蓝描边椭圆气泡 + 双导引圆点**设计，左键点击气泡即可在 4 张实用数据与互动卡片间循环切换：

<p align="center">
  <img src="docs/images/bubble-cards-showcase.png" alt="四合一思想气泡卡片展示" width="100%" />
</p>

- **① 核心双额度概览（默认主卡片）**：顶部显示主指标标题与紧凑重置倒计时，中央滚动大字展示 **5小时剩余额度 %**（随健康度自动由星辰蓝渐变为琥珀橙、告急红），底部蓝紫胶囊同步展示 **周剩余额度 %**（支持在设置中一键互换主副指标）。
- **② 上一轮对话消耗（自动冒泡提醒）**：增量监听本机 Antigravity 会话日志，每当一轮 Agent 思考/工具调用更新，**自动弹出本轮消耗百分比与 Token 明细**，10 秒后自动切回主视图。
- **③ 双进度条与续航预测（Runway Forecast）**：同屏展示 `5H` 与 `周` 双向进度条、今日累计 Token 用量，并根据近 30 分钟消耗速率动态推算当前 5 小时窗口的剩余续航时长。
- **④ Gemini 双子星语互动**：根据当前剩余额度水位（充裕 / 过半 / 告急）以及深夜时段（23:00–05:00）触发不同性格的元气鼓励、省流提示或护眼关怀台词。

---

### 2. 🎭 全 9 套纯线条立绘 · 5 分区部位专属互动与 Live2D 风 WebGL 摸头

<p align="center">
  <img src="docs/images/actions-whiteboard-zh.png" alt="全 9 套纯线条无白边立绘与 5 分区部位互动图鉴" width="100%" />
</p>

| 互动部位 / 手势 | 触发方式 | 专属动作与物理特效 |
| :--- | :--- | :--- |
| **部位 ① · 头顶 / 猫耳 / 呆毛** | 点击顶部（`relY < 0.28`）或鼠标在头顶左右轻抚 | **Live2D 风 WebGL1 `16×24` 局部网格摸头（`pat`）**：以颈部为轴心**仅头部轻微摇摆（`±3.4°`）**，身体、小拳头、裙摆与双靴稳稳保持静止 + 粉色抚摸弧光与温柔呼噜和弦 |
| **部位 ② · 脸颊 / 异色瞳 / 星饰** | 点击面部（`0.28 ≤ relY < 0.48`） | **俏皮偶像眨眼比耶（`wink`）**：轻快侧跳摆出比耶姿势 + 脸侧金色/粉色星芒闪烁与清脆琶音 |
| **部位 ③ · 毛茸茸弯曲猫尾** | 点击右侧猫尾（`charX > 0.68`） | **偷摸尾巴惊呼小跳（`tail`）**：先切 `dangling` 微惊 `'o'` 脸垂直受惊跳起，再切 `pat` 害羞轻扭并弹出专属台词 *「呀！尾巴超敏感的，不许偷摸尾巴喵 >///<」* |
| **部位 ④ · 胸口星石 / 躯干** | 点击胸口（`0.48 ≤ relY < 0.73`） | **双子星零重力悬浮施法（`magic`）**：双脚离地悬浮 + 地面投影动态缩小 + 背后旋转 Canvas 2D 星轨魔法阵与 4 颗公转双子星 |
| **部位 ⑤ · 双腿 / 堆堆袜 / 小皮鞋** | 点击下半身（`relY ≥ 0.73`） | **四段式抛物线欢呼高跳（`jump`）**：蹲伏蓄力 → 抛物线腾空高举双手欢呼（`happy`）→ 缓冲落地 + 地面紫色冲击波纹 |
| **按住拖拽拎起** | 按住拖动（`> 5px`） | **60fps 阻尼摆锤晃动物理（`drag` → `land`）**：切为 `dangling` 悬空拎起态，以衣领为支点随鼠标横移速度自然摆动 + 空中微蹬双脚，松手软着陆回弹 |
| **快速连戳（4 次以上）** | `2.1 秒` 内连点 4 次 | **眩晕跺脚抗议（`tantrum`）**：头顶浮现旋转眩晕星环 + 高频委屈跺脚抗议台词 |
| **贴靠屏幕左/右边缘** | 拖到边缘松手或右键一键切换 | **贴边扒墙歪头探头（`peek`）**：自动切换专属扒墙立绘 + 头顶常驻黑紫环形额度圆标 |

- **像素级鼠标穿透 + 零顶部白条**：基于离屏 Canvas 实时检测立绘像素透明度，空白透明区域 **100% 穿透点击**；同时利用 Win32 `setShape` 物理切除 Windows 11 DWM 非客户区，彻底杜绝失焦白条。
- **零音频文件 Web Audio 合成器**：实时合成 9 种不同交互与任务完成提示音，无需任何外部音频素材，支持音量调节与静音。

---

## 🧠 三合一混合额度与状态引擎原理

```mermaid
flowchart LR
    A["~/.gemini/antigravity/brain<br/>transcript.jsonl 增量字节监听 (2s)"] --> D["QuotaEngine<br/>额度 + 实时任务状态核心"]
    B["🎯 设置面板一键校准<br/>官方剩余 % + 重置倒计时锚点"] --> D
    C["🔌 agy CLI statusLine<br/>官方 quota JSON 自动桥接"] --> D
    D --> E["⚡ 5小时 & 周剩余额度 % & 倒计时"]
    D --> F["🔔 实时任务状态 & ! 完成提醒"]
    D --> G["💬 每轮对话消耗自动冒泡"]
```

1. **零配置开箱即用（本地滚动窗口模式）**：启动后增量读取 `~/.gemini/antigravity/brain/*/.system_generated/logs/transcript.jsonl`，按模型倍率与缓存权重实时推算过去 5 小时与 7 天窗口消耗，并同步解析实时任务状态。
2. **官方百分比一键锚点校准（推荐）**：右键桌宠打开「🎯 额度校准与设置面板」，对照 `Antigravity → Settings → Models` 填入一次当前 **5小时 / 周剩余百分比与重置倒计时**。此后每次对话会在该锚点上精准实时扣减；**当倒计时归零时，自动满血回满 `100%` 并顺延进入下一周期**！
3. **Antigravity CLI 免手填自动同步**：内置 `scripts/agy-statusline-bridge.js`，可在设置面板一键复制 `/statusline` 指令自动同步 CLI 官方 `quota` 字段。

---

## 🚀 手动安装与启动指南

### 环境要求
- 操作系统：**Windows 10 / 11**（macOS / Linux 亦可通过 `npm start` 运行）
- 运行环境：**[Node.js](https://nodejs.org/) 20 或更高版本**

```powershell
git clone https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet.git
cd Antigravity-Gemini-Quota-Pet
npm install
```

| 启动方式 | 操作方法 | 适用场景 |
| :--- | :--- | :--- |
| **方式 A：静默无黑框桌面悬浮宠（推荐）** | 双击根目录 **`启动桌宠(无黑框).vbs`**（可发送快捷方式至桌面或放入 `shell:startup` 开机自启） | 日常桌面陪伴、贴边探头收纳、全屏自动让位 |
| **方式 B：常规批处理 / 命令行启动** | 双击 **`启动桌宠.bat`**（首次运行会自动装依赖）或运行 `npm start` | 首次快速体验或查看调试输出 |
| **方式 C：Antigravity 侧边栏原生插件** | 双击 **`安装Antigravity侧边栏插件.bat`** 或运行 `npm run install:plugin` | 在 Antigravity 右上角 **`+` 菜单 → Gemini 桌宠** 常驻打开，支持一键呼出桌面悬浮窗 |

---

## 🔒 隐私与安全设计

- **100% 纯本地运行，零联网遥测**：不连接任何第三方服务器，不收集任何用户行为数据。
- **只读分析本地元数据**：仅以只读方式统计本机 `transcript.jsonl` 中的模型名、Token 计数与工具状态摘要，绝不读取或上传任何对话正文、API Key、Cookie 或账号登录凭据。

---

## 💖 致谢与鸣谢

本项目的气泡交互与桌面陪伴灵感源自开源社区前辈们的精彩作品，在此向相关原程序作者及历代贡献者、支持者致以诚挚谢意：

- 🐋 **DeepSeek 小鲸鱼挂件**：特别感谢 **月匠（[@MeteorNOX](https://github.com/MeteorNOX)）** 创作并开源了 **[MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget)**（DSH 小鲸鱼记账挂件），奠定了漫画思想泡泡、每轮消耗冒泡提示、Q 弹反馈与边缘吸附翻转的经典设计。
- 🐉 **白龙桌宠增强版**：特别感谢 **[@Wunsch2048](https://github.com/Wunsch2048)**（及原项目 **[jingh12312-rgb/bailong-desktop-pet](https://github.com/jingh12312-rgb/bailong-desktop-pet)**）开源的 **[Wunsch2048/codex-bailong-desktop-pet](https://github.com/Wunsch2048/codex-bailong-desktop-pet)**，启发了本项目 v2.0 的实时任务状态联动、三圆呼吸指示动画、过滤子会话完成提醒、贴边扒墙探头与环形额度圆标、以及全屏视频/游戏自动让位设计。
- 🖥️ **桌面端移植开拓与跨平台贡献**：感谢 **[@Yang-huai406](https://github.com/Yang-huai406)** 维护独立桌面仓库 **[Codex-Whale-Public](https://github.com/Yang-huai406/Codex-Whale-Public)** 并设计了严谨的余额校正与窗口跟随思路；感谢 **[@1llysviel](https://github.com/1llysviel)** 在上游 macOS 透明浮窗适配（PR [#128](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget/pull/128)）中的开拓贡献。
- 🛠️ **向原项目历代代码 PR 贡献者致敬**：**[@ELFsay](https://github.com/ELFsay)**、**[@Jy-EggRoll](https://github.com/Jy-EggRoll)**、**[@ztzpro](https://github.com/ztzpro)**、**[@under-the-ocean](https://github.com/under-the-ocean)**、**[@21253soursweetlemon](https://github.com/21253soursweetlemon)**、**[@fangbm](https://github.com/fangbm)**、**[@xiaolinnnnnnn](https://github.com/xiaolinnnnnnn)**。
- 🤝 **向原项目社区测试、排障与安全反馈支持者致谢**：感谢 **[@yybai25](https://github.com/yybai25)**、**[@0Sakura721](https://github.com/0Sakura721)**、**[@VaeKaras](https://github.com/VaeKaras)**、**[@MengLs1620](https://github.com/MengLs1620)**，B 站用户 **「星丶白羽莲」**，以及所有在 Issue 区与 **QQ 交流群** 中热心反馈与支持的朋友们！

---

## 📄 开源许可与免责声明

- **源代码与文档**：基于 **[MIT License](LICENSE)** 开源。
- **角色美术素材**：按「原样（as-is）」随仓库提供，仅供运行与展示本桌宠挂件使用，不在 MIT 代码再许可范围内，详见 **[PROVENANCE.md](PROVENANCE.md)**。

> **⚠️ 兴趣创作与侵权联系声明**  
> 本项目由本人和 **Antigravity** 完全凭借个人兴趣而创立（非商业性质爱好者项目）。如有侵权和其他不当行为，请通过本仓库 [Issue](https://github.com/fornemadepi/Antigravity-Gemini-Quota-Pet/issues) 联系作者进行整改和删除。  
> *(This project was created purely out of personal interest by the author together with Google Antigravity. If there is any copyright infringement or other inappropriate behavior, please contact the author via GitHub Issues for prompt rectification or removal.)*
