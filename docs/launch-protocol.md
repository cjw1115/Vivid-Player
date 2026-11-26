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
| `vividplayer://play?src=direct&u=<media-url>` | 打开单个 HTTP(S) Media URL |
| `vividplayer://play?src=dash&v=<video-url>&a=<audio-url>` | 播放分离的 DASH audio 和 video |

## 生成 URI

对 file path 和每个 query value 分别使用 UTF-8 percent-encoding。signed URL 要整条编码，包括其中的 `?` 和 `&`。

```powershell
$url = [Uri]::EscapeDataString('https://media.example.com/video.mp4?quality=high&lang=en')
Start-Process "vividplayer://play?src=direct&u=$url&title=Episode%2002&startMs=754000&fullscreen=1"
```

同一个 `vividplayer://play` URI 可通过 `POST /play` 发给正在运行的 PC 或 Xbox。[Vivid Remote HTTP API](remote-api.md)

## Media Handoff

| Query parameter | 说明 |
|---|---|
| `u` | `direct` 必填。可传 MP4、MKV、MP3、HLS（.m3u8）、DASH manifest（.mpd）和 HTTP-FLV。URL 可以没有 file extension |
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
