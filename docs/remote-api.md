# Vivid Remote HTTP API

[帮助首页](../README.md)　[Vivid Player Launch URI](launch-protocol.md)

在 PC 或 Xbox 的 **Settings → Phone remote** 启用 Vivid Remote，记下显示的 HTTP 地址。首选端口是 `8971`，同一台 PC 可使用 `127.0.0.1`。在可信的 LAN 内打开该地址即可使用 Vivid Remote 网页，也可以从脚本调用 API，无需 access token。

[打开媒体](#打开媒体) · [控制播放](#控制播放) · [查询状态](#查询状态) · [调整声音与轨道](#调整声音与轨道) · [浏览媒体库](#浏览媒体库) · [Xbox 导航](#xbox-导航) · [备份与恢复](#备份与恢复) · [旧版接口](#旧版接口)

## 测试页

[打开双语测试页](protocol-test.html#remote)。页首可切换简体中文和英文。也可在 GitHub 选择 **Download raw file**，保存后在浏览器打开。

填入播放器地址后，可直接查看 `GET /api/state` 和 `GET /api/tracks` 的响应。对于 POST，先选端点，再复制生成的 PowerShell 命令并在终端运行。选择 `POST /play` 可切换 JSON 和 URL-encoded form，并保留已输入的媒体链接。选择 `POST /api/playback` 后再选具体命令，两个跳转命令都可输入毫秒数，`seekBy` 还可选择前进或后退 10 秒。

## 打开媒体

`POST /play` 接收字段 `text`。单个 HTTP(S) Media URL 可直接发送，完整的 `vividplayer://play` URI 可携带参数。单流的 `src=direct` 支持 `title`、`startMs`、外挂字幕 `sub` 和仅 PC 生效的 `fullscreen`。分离的视频和音频使用 `src=dash`，也支持 `title`。两种请求格式接受相同的链接。每个 URI 参数分别做 percent-encoding。解码后的 `text` 最多 16,384 个 UTF-16 code units，编码后的请求体最多 64 KiB。[Launch URI 参数表](launch-protocol.md#media-handoff)

| 请求 Content-Type | 请求体示例 | 响应 |
|---|---|---|
| `application/json`（扩展版） | `{"text":"https://media.example.com/video.mp4"}` | `application/json`，例如 `{"ok":true,"code":"started","message":"Playback started."}` |
| `application/x-www-form-urlencoded` | `text=https%3A%2F%2Fmedia.example.com%2Fvideo.mp4` | 两行 `text/plain`，第一行是 `code`，第二行是 `message` |

遥控端点 `POST /play` 只接收 HTTP(S) 媒体地址和 `vividplayer://play` 链接。要用本机文件路径打开视频并指定字幕，请在对应的 Windows 设备上调用 `vividplayer://openfile?path=…&sub=…`。[本地文件启动示例](launch-protocol.md#生成-uri)

以下两个 PowerShell 命令分别用 JSON 和 form 打开同一条链接，从 12 分 34 秒开始播放并加载外挂字幕。`sub` 放在 `text` 的 URI 中，可传 HTTP(S) 地址，也可传播放设备上的绝对路径或本地 `file:///` URI。将 `$base` 替换成设备显示的地址，按需运行其中一个命令。[字幕来源和编码示例](launch-protocol.md#外挂字幕)

```powershell
$base = 'http://127.0.0.1:8971'
$url = [Uri]::EscapeDataString('https://media.example.com/video.mp4')
$sub = [Uri]::EscapeDataString('https://cdn.example/subs?sig=A%2BB&lang=zh')
$link = "vividplayer://play?src=direct&u=$url&sub=$sub&title=Episode%2002&startMs=754000"
$body = @{ text = $link } | ConvertTo-Json -Compress
Invoke-RestMethod "$base/play" -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 60

Invoke-RestMethod "$base/play" -Method Post -ContentType 'application/x-www-form-urlencoded' -Body @{ text = $link } -TimeoutSec 60
```

两种格式都会等待媒体打开结果。字幕随后加载，加载失败时播放器会提示，视频可以继续播放。脚本按 `code` 判断结果，`message` 用于显示，语言跟随播放器。JSON 的 `ok` 仅在 `started` 时为 `true`。

| Code | HTTP status | 含义 |
|---|---|---|
| `started` | 200 | 播放已开始，或媒体已打开并暂停 |
| `failed` | 200 | 打开失败、等待超时，或请求被后续请求取代 |
| `unrecognized` | 200 | 无法识别链接。启用 Vivid Remote 时，form 缺少 `text`、值为空或仅含空白也返回两行 `text/plain` |
| `disabled` | 403 | Vivid Remote 已关闭 |
| `badrequest` | 400 | JSON 无法解析，或 `text` 缺失、类型错误、为空或仅含空白。响应为 JSON |

## 控制播放

`POST /api/playback` 控制当前播放器。请求体为 JSON，必填字符串 `cmd`。仅两个跳转命令需要 `value`，单位为毫秒（ms）。两个命令均将目标限制在 0 到媒体时长之间。直播流返回 `unsupported`，其他不可跳转的媒体可能返回成功但位置保持原值。

| 用途 | `cmd` | 额外参数和单位 | JSON 请求体示例 |
|---|---|---|---|
| 继续已暂停的播放，或重播已结束的媒体 | `play` | 无 | `{"cmd":"play"}` |
| 暂停播放 | `pause` | 无 | `{"cmd":"pause"}` |
| 切换播放和暂停 | `togglePause` | 无 | `{"cmd":"togglePause"}` |
| 停止播放并离开播放页，PC 独立播放窗口会关闭 | `stop` | 无 | `{"cmd":"stop"}` |
| 播放队列中的上一项 | `prev` | 无 | `{"cmd":"prev"}` |
| 播放队列中的下一项 | `next` | 无 | `{"cmd":"next"}` |
| 跳到指定位置，如 1 分 30 秒 | `seekTo` | `value` 必填，有限数值，距开头的 ms | `{"cmd":"seekTo","value":90000}` |
| 从当前位置前进或后退 | `seekBy` | `value` 必填，有限数值，正负偏移量（ms） | 前进 10 秒 `{"cmd":"seekBy","value":10000}`，后退 10 秒 `{"cmd":"seekBy","value":-10000}` |
| 切换静音 | `toggleMute` | 无 | `{"cmd":"toggleMute"}` |
| PC 播放窗口进入全屏，可重复调用 | `enterFullscreen` | 无，需 `Fullscreen` 能力 | `{"cmd":"enterFullscreen"}` |
| PC 播放窗口退出全屏，可重复调用 | `exitFullscreen` | 无，需 `Fullscreen` 能力 | `{"cmd":"exitFullscreen"}` |

在 PowerShell 中可用下面的命令暂停当前视频。

```powershell
$base = 'http://127.0.0.1:8971'
Invoke-RestMethod "$base/api/playback" -Method Post -ContentType 'application/json' -Body '{"cmd":"pause"}'
```

播放、轨道和导航等控制命令成功时返回 `{"ok":true}`。失败时读取 `ok:false`、`code` 和 `message`。`badrequest` 返回 HTTP 400，`disabled` 返回 403。`unsupported`（设备或当前媒体不支持）、`noplayer`（无播放页）、`stale`（引用失效）和 `busy`（当前无法执行）均可返回 HTTP 200。

## 查询状态

`GET /api/state` 返回当前快照，当前版本忽略 `since` 参数。PC 同时打开多个播放窗口时，Vivid Remote 记住最后一次由它打开的播放窗口。该窗口关闭后，控制目标回到当前活动的播放窗口。以下是播放时的部分字段。

```json
{
  "device": "LivingRoom-PC",
  "page": "player",
  "status": "playing",
  "fullscreen": false,
  "playback": {"title":"Episode 02","positionMs":754000,"durationMs":2520000,"paused":false,"isLive":false}
}
```

| 字段 | 含义 |
|---|---|
| `device`、`page` | 设备名和当前页面，例如 `player` 或 `home` |
| `version` | 当前进程内的内容 hash。比较是否相等可判断快照是否变化 |
| `status`、`error` | 扩展版状态值为 `idle`、`opening`、`buffering`、`playing`、`paused`、`ended`、`error`。出错时 `error` 提供显示文案 |
| `fullscreen` | 仅扩展版 PC 返回。当前窗口处于全屏时为 `true` |
| `inputFocus`、`form` | 在 Xbox 上分别表示当前输入框可接收遥控文本、当前有可遥控的表单。PC 上两者均为 `false` |
| `playback` | 在播放页提供标题 `title`、位置 `positionMs` 和时长 `durationMs`（ms）、`paused`、`isLive`、`canPrevious`、`canNext` |
| `playback.volume`、`muted`、`speed`、`subtitleDelayMs` | 音量（0–100）、静音状态、播放倍率、字幕偏移（ms）。这些字段均位于 `playback` 中 |
| `playback.art` | 当前封面标识。非空时可传给 `GET /api/art?v=…` |
| `playback.width`、`height`、`hdrFormat`、`videoCodec` | 有可用视频信息时返回的扩展字段，位于 `playback` 中。宽高单位为 px |
| `caps` | 设备支持的功能，整数 bitmask。例如 PowerShell 的 `($s.caps -band 131072) -ne 0` 检查 `Fullscreen`，其中 `$s = Invoke-RestMethod "$base/api/state"` |

返回 `status` 的设备支持扩展版协议，平台专属功能还需检查 `caps`。若脚本需观察自然结束，可关闭自动连播和循环，以免两次查询之间切换到下一项。

<details>
<summary>全部 capability flags</summary>

Navigation 1、Playback 2、Volume 4、Tracks 8、Speed 16、SubtitleDelay 32、Browse 64、Push 128、Text 256、Form 512、Plex 1024、Logs 2048、Menu 4096、AddOnline 8192、AddCustom 16384、NavigationSetup 32768、Backup 65536、Fullscreen 131072。

</details>

## 调整声音与轨道

| Endpoint | 参数和单位 | 请求示例 |
|---|---|---|
| `POST /api/volume` | `percent` 必填，0–100 的整数（%）。大于 0 会解除静音 | `{"percent":40}` |
| `POST /api/speed` | `rate` 必填，0.25–4 的播放倍率，`1` 为原速。直播流返回 `unsupported` | `{"rate":1.25}` |
| `POST /api/subtitle-delay` | `ms` 必填，有符号 32 位整数，指定绝对偏移（ms）。正值延后，负值提前，`0` 复位 | 提前 250 ms，`{"ms":-250}` |
| `GET /api/tracks` | 无参数，列出当前媒体的轨道 | `Invoke-RestMethod "$base/api/tracks"` |
| `POST /api/tracks` | `kind` 为 `video`、`audio`、`subtitle` 或 `danmaku`，`id` 为该类型列表返回的字符串，两者必填 | 切换音轨 `{"kind":"audio","id":"2"}`，关闭字幕 `{"kind":"subtitle","id":"-1"}` |

`GET /api/tracks` 返回与四种 `kind` 同名的数组。每项包含 `id`、显示标题 `title`、说明 `detail` 和布尔值 `selected`。扩展版可返回 `language`、`codec`、`sourceTitle`（原始轨道标题）。切换媒体后应重新读取轨道 ID。

## 浏览媒体库

`GET /api/browse?scope=local&offset=0&limit=50` 返回路径 `crumbs`、条目 `items` 和是否还有下一页的 `hasMore`。`scope` 必填，可用 `local`、`online` 或 `custom`。`offset` 是跳过的条目数，默认 0。`limit` 是每页条目数，默认 50，范围 1–100。可选 `q` 搜索标题，`path` 传目录的 `ref`，`source` 可在 `custom` 根目录指定来源 ID。

下表的 `…` 需换成上一步响应中的值。URL 的 query 值按项做 percent-encoding。

| 用途 | 请求示例 | 参数与结果 |
|---|---|---|
| 电影详情 | `GET /api/detail?ref=…` | 使用电影条目的 `ref`，返回简介、时长（ms）和 `versions` |
| 剧集与分季 | `GET /api/series?ref=…&season=…` | 使用剧集的 `ref`。省略 `season` 读取默认季，切季时传 `seasons[].id` |
| 单集版本 | `GET /api/versions?ref=…` | 使用单集的 `ref`，返回可播放的 `ref` 和版本列表 |
| 播放条目 | `POST /api/open`　`{"ref":"…","version":0,"resume":true}` | `ref` 必填，有 `playRef` 时可用它直接播放。`version` 是从 0 开始的版本索引，省略选默认版本。`resume` 为 `true` 续播、`false` 从头播，省略按播放器设置 |
| 读取缩略图 | `GET /api/thumb?ref=…` | 直接使用响应中 `thumb`、`poster` 等字段给出的图片路径 |
| 添加来源 | `POST /api/add`　`{"scope":"online"}` | `scope` 必填，`online` 或 `custom`。需有对应的 `AddOnline` 或 `AddCustom` 能力，在设备上打开添加页面 |

## Xbox 导航

| 操作 | 请求示例 | 参数与行为 |
|---|---|---|
| 切换到 Navigation mode | `POST /api/navigation`，无参数 | 需要 `NavigationSetup`。保存设置成功后返回 `{"ok":true}`，随后请求重启。若仍在原模式，关闭并重新打开播放器，再检查 `caps` 中的 `Navigation` |
| 发送遥控按键 | `POST /api/key`　`{"key":"up","repeat":false}` | `key` 必填，可用 `up`、`down`、`left`、`right`、`ok`、`back`、`home`、`menu`。`menu` 需有 `Menu` 能力，其余按键需有 `Navigation` |
| 长按 | `POST /api/key`　`{"key":"ok","repeat":true}` | `repeat` 为布尔值，默认 `false`。长按方向键时重复发送，长按确认键时发送一次，打开菜单 |

## 备份与恢复

需要 `Backup` 能力。先上传备份并检查返回的摘要，再确认导入。

| 步骤 | 请求示例 | 响应 |
|---|---|---|
| 导出 | `POST /api/backup/export`，无参数 | `application/octet-stream` 备份文件 |
| 预览导入 | `POST /api/backup/preview`，请求体为备份文件的原始字节，最大 32 MiB | JSON 包含摘要 `summary` 和一次性 `token` |
| 确认导入 | `POST /api/backup/import`　`{"token":"…"}` | 从同一 client IP 在 5 分钟内提交最近一次预览的 `token`。导入成功后请求重启 |

## 旧版接口

以下 POST 使用 `application/x-www-form-urlencoded`。表单控件的 ID 取自当前 `GET /form` 响应。

| 用途 | 请求示例 | 响应 |
|---|---|---|
| 检查输入焦点 | `GET /input-focus` | JSON 布尔值 |
| 读取表单 | `GET /form` | 当前表单 JSON，无表单时为 `null` |
| 向输入框发送文本 | `POST /send`　`text=Hello` | `ok` 或 `nofield` |
| 修改表单字段 | `POST /field`　`id=…&value=Hello` | `ok` 或 `stale` |
| 按下表单按钮 | `POST /press`　`id=…` | `ok` 或 `stale` |
| 提交 Plex PIN | `POST /plexpin`　`id=…&code=…` | `ok` |
| 领取待打开链接 | `GET /open` | 待打开的 URL，无链接时为空文本 |
| 查看或下载日志 | `GET /logs`、`GET /logs/file` | 日志页面（HTML）、日志文件（ZIP） |
