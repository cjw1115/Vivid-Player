# Vivid Remote HTTP API

[帮助首页](../README.md)　[Vivid Player Launch URI](launch-protocol.md)

在 PC 或 Xbox 的 **Settings → Phone remote** 启用 Vivid Remote，使用显示的 `http://host:port`。默认 port 为 `8971`，同一台 PC 可使用 `127.0.0.1`。打开 base URL 可使用 Vivid Remote 网页。

HTTP API 用于可信的 LAN，无需 access token。`GET /api/state` 返回 `status` 时，可使用下文标注的扩展版功能。

## 测试页

填入 Vivid Remote 的 base URL，即可查看 Status 和 Tracks 的 response，或生成 PowerShell command。GitHub 的 **Download raw file** 可把测试页保存到设备上。[打开 HTTP API 测试页](protocol-test.html#remote)

选择 **POST /play (Open Media URL)** 后，在 **Content-Type** 选 **URL-encoded form** 或 **JSON**。切换时会保留输入的 Media URL 或 URI。

## POST /play

`text` 接受 HTTP(S) Media URL 或完整的 `vividplayer://play` URI。标题、起播位置、PC Fullscreen 和分离 audio/video 使用同一组 query parameters。[Media Handoff](launch-protocol.md#media-handoff)

| Request Content-Type | Request body | Response Content-Type |
|---|---|---|
| `application/json`（扩展版） | `{"text":"https://media.example.com/video.mp4"}` | `application/json` |
| `application/x-www-form-urlencoded` | `text=https%3A%2F%2Fmedia.example.com%2Fvideo.mp4` | `text/plain` |

JSON 示例

```powershell
$base = 'http://127.0.0.1:8971'
$url = [Uri]::EscapeDataString('https://media.example.com/video.mp4')
$link = "vividplayer://play?src=direct&u=$url&title=Episode%2002&startMs=754000"
$body = @{ text = $link } | ConvertTo-Json -Compress
Invoke-RestMethod "$base/play" -Method Post -ContentType 'application/json' -Body $body -TimeoutSec 60
```

URL-encoded form 示例，沿用上面的 `$base` 和 `$link`

```powershell
Invoke-RestMethod "$base/play" -Method Post -ContentType 'application/x-www-form-urlencoded' -Body @{ text = $link } -TimeoutSec 60
```

两种 request 都会等待播放结果。JSON response 示例为 `{"ok":true,"code":"started","message":"Playback started."}`。`ok` 为 boolean，仅 `started` 时为 `true`。`message` 用于显示，会随播放器语言变化。URL-encoded form 的 response body 第一行是 `code`，第二行是 `message`。

| Code | HTTP status | 说明 |
|---|---|---|
| `started` | 200 | 媒体已开始播放或处于暂停 |
| `failed` | 200 | 打开失败、超时或被后续 request 取代 |
| `unrecognized` | 200 | 无法识别 Media URL 或 URI。Vivid Remote 启用时，缺少 `text`、值为空或仅含空白的 form 也返回两行 `text/plain`，第一行是 `unrecognized`，第二行是 `message` |
| `disabled` | 403 | Vivid Remote 已关闭 |
| `badrequest` | 400 | 仅 JSON request。JSON 无法解析，或 `text` 缺失、不是 string、为空或仅含空白时，返回 JSON error |

## Playback Commands 和 Tracks

以下 POST 使用 `application/json`。成功返回 `{"ok":true}`。失败时读取 `ok:false`、`code` 和 `message`。`badrequest` 返回 400，`disabled` 返回 403，`unsupported`、`noplayer`、`stale`、`busy` 也可能返回 200。

| Endpoint | Request body 或 Response |
|---|---|
| `POST /api/playback` | `{"cmd":"play"}` 播放。`pause` 暂停，`togglePause` 切换，`stop` 停止并离开播放页，`next`/`prev` 切换，`toggleMute` 切换 mute |
| `POST /api/playback` | `{"cmd":"seekTo","value":754000}` 指定位置。`{"cmd":"seekBy","value":-10000}` 后退 10 s。`value` 的单位是 ms，live stream 不可 seek |
| `POST /api/playback` | `{"cmd":"enterFullscreen"}` 进入 Fullscreen，`{"cmd":"exitFullscreen"}` 退出。扩展版仅 PC，需有 playback window，可重复发送同一 command |
| `POST /api/volume` | `{"percent":40}`，integer，范围 0–100 |
| `POST /api/speed` | `{"rate":1.25}`，范围 0.25–4，live stream 不可变速 |
| `POST /api/subtitle-delay` | `{"ms":-250}`，integer，单位 ms，可正可负 |
| `GET /api/tracks` | 返回 `video`、`audio`、`subtitle`、`danmaku` arrays。每项有 string `id`、显示标题 `title`、说明 `detail` 和 boolean `selected`。扩展版还含 `language`、`codec`、`sourceTitle`（原始 track title） |
| `POST /api/tracks` | `{"kind":"audio","id":"2"}`。从对应 array 原样传回 string `id`。用 `{"kind":"subtitle","id":"-1"}` 关闭字幕 |

## Playback State

`GET /api/state` 立即返回完整 snapshot。当前忽略 `since`。`version` 是同一 process 内的 content hash，可比较是否相等来判断 snapshot 有无变化。

| Field | 说明 |
|---|---|
| `status` | 扩展版 playback status。`idle` 空闲、`opening` 正在打开、`buffering` 等待数据、`playing` 播放、`paused` 暂停、`ended` 播完、`error` 失败或提前中断 |
| `error` | 扩展版显示用文案。client 按 `status` 分支 |
| `fullscreen` | 扩展版 PC 的 Fullscreen state |
| `playback` | `title`、`positionMs`、`durationMs`、`paused`、`isLive`、`volume`、`muted` 等。扩展版 video 还含 `width`、`height`（px）、`hdrFormat`、`videoCodec` |
| `device`、`page`、`caps` | 设备名、当前页面、capability bitmask |

如果由 script 控制续播，可关闭自动连播和循环，避免两次 GET 之间切到下一项。PC 打开多个 playback windows 时，优先控制最近由 Vivid Remote 打开且仍在运行的那个。

<details>
<summary>Media Library、Xbox Navigation、Backup 和 Legacy Endpoints</summary>

| Endpoint | 用途 |
|---|---|
| `GET /api/browse?scope=local` | `scope` 为 `local`、`online` 或 `custom`。支持 query parameters `source`、`path`、`q`、`offset`、`limit`。`offset` 默认 0，`limit` 默认 50，最大 100 |
| `POST /api/open` | 打开 Media Library 条目。JSON 如 `{"ref":"…","version":0,"resume":true}`。`ref` 取自 Browse 或 Detail response，有 `playRef` 时可直接播放。`version` 为从 0 开始的 index，省略用默认版本。`resume` 为 `true` 续播、`false` 从头播，省略用播放器设置 |
| `GET /api/detail?ref=…`、`GET /api/series?ref=…&season=…`、`GET /api/versions?ref=…` | 电影详情、分季剧集、媒体版本 |
| `GET /api/thumb?ref=…`、`GET /api/art?v=…` | thumbnail、当前封面。`v` 取 `playback.art` |
| `POST /api/key` | Xbox Navigation mode 下传 `{"key":"up","repeat":false}`，也可用 `down`、`left`、`right`、`ok`、`back`、`home`、`menu` |
| `POST /api/navigation` | 保存 Navigation mode，返回成功后请求重启 Vivid Player。若 app 仍开着，请关闭并重新打开。生效后 `caps` 包含 Navigation |
| `POST /api/add` | 支持的设备可传 `{"scope":"online"}` 或 `{"scope":"custom"}` 打开添加来源 |
| `POST /api/backup/export` | 下载 backup |
| `POST /api/backup/preview` | 上传 backup 的 raw bytes，最大 32 MiB。返回摘要和 `token` |
| `POST /api/backup/import` | 同一 client 在五分钟内传 `{"token":"…"}`，成功后重启 |
| `GET /input-focus`、`GET /form` | input focus、remote form |
| `POST /send`、`POST /field`、`POST /press` | form fields 分别为 `text`、`id` 和 `value`、`id` |
| `POST /plexpin`、`GET /open` | Plex authorization、待打开 URL |
| `GET /logs`、`GET /logs/file` | logs 页面和 ZIP |

`caps` 常用 flags 有 Playback 2、Volume 4、Tracks 8、Speed 16、SubtitleDelay 32、Browse 64、Push 128、Backup 65536、Fullscreen 131072。其他 flags 有 Navigation 1、Text 256、Form 512、Plex 1024、Logs 2048、Menu 4096、AddOnline 8192、AddCustom 16384、NavigationSetup 32768。

</details>
