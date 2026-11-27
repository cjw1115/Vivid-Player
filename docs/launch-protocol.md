# Vivid Player Launch URI

[帮助首页](../README.md)　[Vivid Remote HTTP API](remote-api.md)

在 Windows 上打开这些 URI 即可启动 Vivid Player，无需启用 Vivid Remote。

## 测试页

填入 absolute file path 或 Media URL，即可生成、复制或打开 Launch URI。[打开 Launch URI 测试页](protocol-test.html#launch)

## Launch URI

| URI | 用途 |
|---|---|
| `vividplayer://openfile` | 启动或唤起播放器 |
| `vividplayer://openfile?path=<path>` | 打开已有 file 或 Blu-ray/DVD folder。使用 absolute path，可重复传 `path` 打开多个 file |
| `vividplayer://openfile?path=<path>&sub=<subtitle>` | 打开本地媒体，同时加载并选中指定的外挂字幕。传入多个 `path` 时，`sub` 只作用于起播项 |
| `vividplayer://play?src=direct&u=<media-url>` | 打开单个 HTTP(S) Media URL |
| `vividplayer://play?src=dash&v=<video-url>&a=<audio-url>` | 播放分离的 DASH audio 和 video |

## 生成 URI

对 file path 和每个 query value 分别使用 UTF-8 percent-encoding。signed URL 要整条编码，包括其中的 `?` 和 `&`。

例如，本地视频和字幕可以使用不同的文件名。下面的网页代码为 `D:\Videos\A+B.mkv` 指定 `D:\Subs\简体 中文.ass`。`openfile` 的 `path` 和 `sub` 分别用 `encodeURIComponent` 编码，空格写为 `%20`，文件名中的 `+` 写为 `%2B`。

```js
const path = String.raw`D:\Videos\A+B.mkv`;
const sub = String.raw`D:\Subs\简体 中文.ass`;
location.href = `vividplayer://openfile?path=${encodeURIComponent(path)}&sub=${encodeURIComponent(sub)}`;
```

不传媒体路径时可直接使用 `vividplayer://openfile` 唤起播放器。要播放网络媒体，可以使用 `play?src=direct`。

```powershell
$url = [Uri]::EscapeDataString('https://media.example.com/video.mp4?quality=high&lang=en')
Start-Process "vividplayer://play?src=direct&u=$url&title=Episode%2002&startMs=754000&fullscreen=1"
```

同一个 `vividplayer://play` URI 可通过 `POST /play` 发给正在运行的 PC 或 Xbox。[Vivid Remote HTTP API](remote-api.md)

## Media Handoff

| Query parameter | 说明 |
|---|---|
| `u` | `direct` 必填。可传 MP4、MKV、MP3、HLS（.m3u8）、DASH manifest（.mpd）和 HTTP-FLV。URL 可以没有 file extension |
| `sub` | `direct` 可选。视频打开后加载并选中一条外挂字幕。省略或传空值时沿用播放器的字幕设置。[字幕来源和编码示例](#外挂字幕) |
| `v`、`a` | `dash` 必填。分别为 video track 和 audio track 的 HTTP(S) URL |
| `title` | 可选显示标题，省略时使用 Media URL 的 hostname |
| `page` | 可选来源页面 URL，用于识别当前媒体等功能 |
| `referer`、`ua` | 可选 HTTP headers，分别对应 Referer 和 User-Agent |
| `startMs` | 扩展版 `direct` 的起播位置，non-negative integer，单位 ms。`0` 从头播放，省略时沿用续播设置。仅对 seekable 且 duration 已知的媒体生效，超出 duration 的值限制在结束前 |
| `fullscreen` | 扩展版 `direct` 的 PC 选项。`1` 为 Fullscreen，`0` 为 Windowed，省略时沿用播放器设置 |

<details>
<summary>其他 Query Parameters</summary>

| Query parameter | 说明 |
|---|---|
| `dur` | DASH duration，单位 s，可带小数 |
| `vinit`、`vidx`、`ainit`、`aidx` | fMP4 video/audio 的 initialization 和 index byte ranges，如 `0-1330` |
| `vcodecs`、`acodecs`、`vmime`、`amime` | video/audio codec identifiers 和 MIME types |
| `vw`、`vh`、`vbw`、`abw` | video width 和 height（px），video/audio bitrate（bit/s） |
| `vq`、`vcodec`、`aq`、`akind` | PC logs 使用的 video quality 和 audio type |
| `live=1` | `direct` 的 live hint，播放器会探测媒体能否 seek |

</details>

## 外挂字幕

`openfile?path=…` 和 `play?src=direct` 均可传一个可选的 `sub`。字幕来源支持 HTTP(S) 下载地址、带盘符的 Windows 绝对路径和本地 `file:///` URI。省略或传空值时沿用播放器的字幕设置。本地路径由**播放设备**读取。例如，通过 `POST /play` 将直链发到 Xbox 时，字幕文件需要位于 Xbox 能读取的位置。链接过期或文件无法加载时，播放器会提示，视频仍可播放。

简单路径可以直接写成 `sub=d:\code\test.ass`。生成链接时，将字幕的完整原始值作为一个 query value 编码一次，以保留空格、`+`、`&`、`#` 和原有的百分号转义。

| 字幕来源 | 原始值 | 编码后的参数 |
|---|---|---|
| 本地文件 | `D:\Subs\Ep 1.ass` | `sub=D%3A%5CSubs%5CEp%201.ass` |
| 本地文件 URI | `file:///D:/Subs/Ep%201.srt` | `sub=file%3A%2F%2F%2FD%3A%2FSubs%2FEp%25201.srt` |
| 带签名的下载地址 | `https://cdn.example/subs?sig=A%2BB&lang=zh` | `sub=https%3A%2F%2Fcdn.example%2Fsubs%3Fsig%3DA%252BB%26lang%3Dzh` |

网站若提供已编码的视频和字幕占位符，可使用模板 `vividplayer://play?src=direct&u={video_encode_url}&sub={subtitle_encode_url}`。

网络字幕支持 SRT、ASS、SSA、WebVTT、MicroDVD 文本 SUB 和 PGS（`.sup`、`.pgs`），单文件最大 64 MiB。下载地址可以没有扩展名，需要鉴权时可使用签名 URL。本地还支持 VobSub，将 `sub` 指向 `.idx`，并把同名的 `.sub` 数据文件放在同一目录。
