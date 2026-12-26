# 百衲（Baina）交接说明 / Handover notes

中文在前，[English below](#english)。改动时两种语言一起改。 / Chinese first, English below. Keep both versions in step.

2–4 人联机拼布棋。纯静态单页，中文、英文界面，不用登录，打开链接就能玩。主人用哪种语言，就用哪种语言沟通。

## 命令

- `npm install`
- `npm run build`：把 MQTT.js 和标题字体内联进 `src/index.html`，生成 `dist/index.html`
- `npm run dev`：本机打开 http://localhost:9001/ ，用本地中转代替公共中转
- `npm test`：三台模拟设备加一个电脑下完整局。需要 `pip install playwright && playwright install chromium`。只能在 macOS / Linux 上跑（用到 `SIGUSR1`）

只改 `src/index.html`，不要改 `dist/`。

## 主人定下的要求

- 默认棋盘 20×20。“快局”小棋盘（2/3/4 人为 12/14/16）是可选项。
- 必须真正公开：朋友不登录、不授权就能入座和落子。
- 这是原创游戏。保留自己的名字、美术、共用布篮、线轴起点和纽扣计分；不要改成 Blokus 的名字、外观、棋子组合或规则书。

## 规则（引擎在脚本开头，`fresh` / `legal` / `play` / `score`）

- 第一块布盖住自己的线轴；之后与自己的布角碰角，边不能相邻。和别人的布可以任意相邻。
- 别人还没起步时，不能盖住他的线轴。
- 4 块碎布共用，用掉即补；每人另有 3 块一格补丁。
- 无处可缝自动跳过；所有人都无处可缝时整篮更换，最多两次，仍不行则结束。
- 每格 1 分，每颗盖住的纽扣加 3 分；同分比纽扣数。

## 架构

- 房间状态 `R`：`{host, st, seats:[{o:设备id, n:名字, b:是否电脑}], seed, g:第几局, N, mv:["格位,朝向,x,y"], v:版本, ack}`。
- 棋盘不存储，由 `replay(R)` 用 `seed + mv` 重放得出。改动随机数顺序、`SH` 的顺序或 `fresh` 会让旧对局重放出错。
- 所有修改都是 `OPS` 里的一个操作。开房间的设备是唯一裁判：其他设备把操作发给它，它校验、执行、`v+1`，再广播整个 `R`。
- 客人每 2.5 秒重发操作，直到自己的操作 id 出现在 `ack` 里，约 15 秒后提示房主不在线。
- 传输：同时连两个公共 MQTT 中转（`BROKERS`），靠 `v` 去重。状态用 retained 消息，晚到的人也能收到。
- 主题名和 AES-GCM 密钥由 6 位房间号经 PBKDF2 得出。知道房间号的人都能进，也能伪造消息，这是朋友局的取舍。
- `crypto.subtle` 只在 https 或 localhost 可用。
- 房主的状态存在 localStorage 的 `bn-host-<房间号>`，刷新后可继续；设备 id 是 `bn-id`。

## 中英文

- 首次打开按浏览器语言选择：中文浏览器显示中文，其他显示英文。右上角按钮切换，选择存在 localStorage 的 `bn-lang`。对局中可在“规则”里切换。
- 固定文字：中文写在标签里，英文写在 `data-en`；属性用 `data-en-aria-label`、`data-en-placeholder`。`data-en` 会当 HTML 插入，只能放自己写的文字。
- 脚本里的文字用 `T('中文','English')`。新增文字必须两种语言都写。
- 每人各选语言，同一房间可以不同。默认名字在 `R` 里一律存中文（`玩家`、`电脑`），显示时由 `nm()` 翻译；不要把翻译后的名字存进 `R`。

## 已知缺口

1. 2026-12-25 在线上用同一台电脑的两个浏览器标签页，经公共中转试过入座和各落一子，正常。还没用真手机测过，也没在线上下完整局。先用两部真手机试一局。
2. 房主锁屏或离开，对局会停住，没有房主转移。
3. 公共中转没有可用性保证，也可能被公司或酒店网络拦截。
4. 设备 id 丢失（清除数据、换浏览器）后不能认领原座位。
5. 没有断线玩家的托管、回合计时和悔棋。

## 建议的下一步

- 首选：换成自己的小后端，例如 Cloudflare Durable Objects，每个房间一个对象。`OPS` 和引擎可以原样搬到服务器，一次解决缺口 1–4。只需替换 `openNet` / `mutate` / `enter`。
- 在此之前的小改动：加“认领座位”，客人显示房主是否在线。

## 部署

线上地址：https://mavis8427.github.io/Baina/ （GitHub Pages，仓库 `mavis8427/Baina`，公开）。

- 推送到 `main` 就会自动构建并发布，流程在 `.github/workflows/pages.yml`；也可以在 Actions 页手动运行。所以推送 `main` 等于上线，先问主人。
- 流程只构建，不跑 `npm test`；推送前先在本机测。
- `dist/` 不进仓库，由流程生成。仓库 Settings → Pages 的 Source 必须是 GitHub Actions。
- 网站在子路径 `/Baina/` 下，页面里不要用 `/` 开头的绝对路径。
- 改动流程文件时，推送用的 GitHub 登录要有 `workflow` 权限，否则会被拒绝：`gh auth refresh -h github.com -s workflow`。

`netlify.toml` 是备用方案，目前没有使用。换托管平台、注册账号或启用付费服务前，先问主人。

## 约定

- 其他设备传来的名字等内容一律当文本，用 `esc()` 或 `textContent`，消息先过 `valid()`。
- 手机 360px 宽不能横向滚动，按钮高度至少 44px。
- 拼块除颜色外还要有不同花纹，照顾色弱玩家。
- 页面不从外部网站加载字体等资源（Google 在部分地区很慢或打不开）。标题字体是 `src/title-font.woff2`，只含英文、数字、标点和“百衲怎么玩联机房间本对局赢了平”；标题用到新的汉字时要重新取子集，否则那个字会用系统字体。许可证是 `src/title-font-OFL.txt`，随字体一起保留。

---

<a id="english"></a>

# English

An online patchwork board game for 2–4 players. A purely static single page with a Chinese and English interface. No login: open the link and play. Talk to the owner in whichever language they use.

## Commands

- `npm install`
- `npm run build`: inlines MQTT.js and the title font into `src/index.html` and writes `dist/index.html`
- `npm run dev`: serves http://localhost:9001/ with local relays in place of the public ones
- `npm test`: three simulated devices plus one bot play a full game. Needs `pip install playwright && playwright install chromium`. Runs only on macOS / Linux (it uses `SIGUSR1`)

Edit only `src/index.html`, never `dist/`.

## Owner's requirements

- The default board is 20×20. The small "quick" board (12/14/16 for 2/3/4 players) is optional.
- It must be truly public: friends can take a seat and play without logging in or granting access.
- This is an original game. Keep its own name, art, shared basket, spool starts and button scoring. Don't change it to use Blokus's name, look, piece set or rulebook.

## Rules (the engine is at the top of the script: `fresh` / `legal` / `play` / `score`)

- Your first patch covers your own spool. After that, patches must touch your own corner to corner, never edge to edge. They can touch other players' patches in any way.
- You can't cover another player's spool before they have started.
- Four patches are shared and replaced as they are used. Each player also has 3 one-square patches.
- A player with nowhere to sew is skipped automatically. If nobody can sew, the whole basket is swapped, at most twice; if that doesn't help, the game ends.
- 1 point per square, plus 3 per covered button. Ties are broken by button count.

## Architecture

- Room state `R`: `{host, st, seats:[{o:device id, n:name, b:is bot}], seed, g:game number, N, mv:["slot,orientation,x,y"], v:version, ack}`.
- The board isn't stored. `replay(R)` rebuilds it from `seed + mv`. Changing the order of random calls, the order of `SH`, or `fresh` breaks the replay of existing games.
- Every change is an operation in `OPS`. The device that opened the room is the only referee: other devices send it operations, and it validates them, applies them, does `v+1`, then broadcasts the whole `R`.
- Guests resend an operation every 2.5 seconds until its id appears in `ack`. After about 15 seconds they are told the host is offline.
- Transport: connects to two public MQTT relays at once (`BROKERS`) and removes duplicates using `v`. State messages are retained, so late arrivals get them too.
- The topic name and AES-GCM key are derived from the 6-letter room code with PBKDF2. Anyone with the code can join and can also forge messages, an accepted trade-off for games among friends.
- `crypto.subtle` works only on https or localhost.
- The host's state is saved in localStorage as `bn-host-<room code>`, so a refresh can continue. The device id is `bn-id`.

## Chinese and English

- The first visit follows the browser language: Chinese browsers get Chinese, all others English. The button at the top right switches, and the choice is saved in localStorage as `bn-lang`. During a game, switch from Rules.
- Fixed text: Chinese goes in the markup and English in `data-en`. Attributes use `data-en-aria-label` and `data-en-placeholder`. `data-en` is inserted as HTML, so put only our own text in it.
- Text in the script uses `T('中文','English')`. New text must be written in both languages.
- Each player picks their own language, even within one room. Default names are always stored in `R` in Chinese (`玩家`, `电脑`) and translated for display by `nm()`. Never store a translated name in `R`.

## Known gaps

1. On 2026-12-25, two browser tabs on one computer joined a room on the live site over the public relays and each made one move without problems. It hasn't been tried on real phones, and no full game has been played on the live site. Try a game on two real phones first.
2. If the host locks their screen or leaves, the game stalls. There is no host handover.
3. The public relays come with no uptime guarantee, and company or hotel networks may block them.
4. If the device id is lost (data cleared, different browser), the player can't reclaim their seat.
5. No stand-in for disconnected players, no turn timer and no undo.

## Suggested next steps

- First choice: move to a small backend of our own, such as Cloudflare Durable Objects with one object per room. `OPS` and the engine can move to the server unchanged, which fixes gaps 1–4 at once. Only `openNet` / `mutate` / `enter` need replacing.
- Smaller changes before that: add "reclaim my seat", and show guests whether the host is online.

## Deployment

Live at https://mavis8427.github.io/Baina/ (GitHub Pages, public repo `mavis8427/Baina`).

- Every push to `main` builds and publishes automatically through `.github/workflows/pages.yml`. It can also be run by hand from the Actions page. Pushing `main` therefore means going live, so ask the owner first.
- The workflow only builds; it doesn't run `npm test`. Test locally before pushing.
- `dist/` isn't in the repo; the workflow generates it. In the repo's Settings → Pages, Source must be GitHub Actions.
- The site lives under the `/Baina/` subpath, so don't use absolute paths starting with `/` in the page.
- To change the workflow file, the GitHub login used for pushing needs the `workflow` permission, or the push is rejected: `gh auth refresh -h github.com -s workflow`.

`netlify.toml` is a fallback and isn't used now. Ask the owner before changing hosts, creating accounts or turning on paid services.

## Conventions

- Treat names and anything else from other devices as plain text: use `esc()` or `textContent`, and pass messages through `valid()` first.
- No horizontal scrolling at 360px phone width. Buttons are at least 44px tall.
- Patches differ by pattern as well as colour, for colour-blind players.
- The page loads no fonts or other assets from outside sites (Google is slow or blocked in some places). The title font is `src/title-font.woff2` and holds only English letters, digits, punctuation and "百衲怎么玩联机房间本对局赢了平". If a heading needs a new Chinese character, make a new subset, or that character falls back to a system font. Its license is `src/title-font-OFL.txt`; keep it with the font.
