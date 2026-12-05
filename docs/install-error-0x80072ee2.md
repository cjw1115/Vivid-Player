# 微软商店卡在「检查设备的许可证」（0x80072EE2）

[← 返回帮助首页](../README.md)

如果 Microsoft Store 安装或更新应用时卡在「正在检查设备的许可证」，随后报 `0x80072EE2`，表示请求超时。逐个检测微软公布的商店域名，可以看出哪些地址能收到响应，哪些连接失败。 [微软的超时错误码说明](https://learn.microsoft.com/en-us/windows/win32/winhttp/error-messages) · [微软公布的商店端点](https://learn.microsoft.com/en-us/intune/fundamentals/endpoints#microsoft-store)

## 检测商店域名

在出问题的电脑上打开 PowerShell，粘贴整段命令。

```powershell
$storeHosts = @(
    'licensing.mp.microsoft.com'
    'purchase.md.mp.microsoft.com'
    'displaycatalog.mp.microsoft.com'
    'storeedgefd.dsx.mp.microsoft.com'
)

foreach ($server in $storeHosts) {
    Write-Host "`n=== $server ==="
    curl.exe --silent --show-error --output NUL `
        --connect-timeout 5 --max-time 12 `
        --write-out 'HTTP=%{http_code} DNS=%{time_namelookup}s TCP=%{time_connect}s TLS=%{time_appconnect}s\n' `
        "https://$server/"
}
```

## 看结果

| 结果 | 怎么判断 |
| --- | --- |
| `HTTP=200`、`204`、`403`、`404` 等 | 该域名的 HTTPS 请求收到了响应。 |
| `HTTP=000`，提示 `Could not resolve host` | 该域名解析失败。 |
| `HTTP=000`，提示 `Connection timed out` 或其他错误 | 该域名没有收到 HTTP 响应。记下域名和完整报错。 |

如果商店仍然报错，请附上整段检测输出。即使四个域名都有响应，这些结果也只验证了 HTTPS 连通性，实际许可检查结果以商店为准。 [问题反馈说明](./report-issue.md)
