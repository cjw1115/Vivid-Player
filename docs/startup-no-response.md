# 安装后点击启动没反应怎么办

[← 返回帮助首页](../README.md)

**点击启动没反应，先下载安装下面的微软运行库，装完再打开 Vivid Player。**

## 先安装微软运行库

1. 下载 [微软官方运行库安装器](https://aka.ms/windowsappsdk/1.8/1.8.260921001/windowsappruntimeinstall-x64.exe)。这个链接适用于普通 Intel / AMD 电脑；骁龙等 ARM 电脑请到 [微软下载页](https://learn.microsoft.com/en-us/windows/apps/windows-app-sdk/downloads-archive#windows-app-sdk-18) 选择 **1.8 → Installer（arm64）**。
2. 下载后，右键安装器 → **以管理员身份运行**，等待安装结束。
3. 从开始菜单重新打开 Vivid Player。

**安装后仍然打不开，再按下面的方法抓记录。**

## 仍然打不开时抓记录

这个工具可以记录启动时发生了什么，方便我们定位问题。

1. 下载微软的 [Process Monitor](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon)，解压后，右键 **Procmon64.exe → 以管理员身份运行**。ARM 电脑运行 **Procmon64a.exe**。
2. 如果弹出筛选窗口，先点 **OK**。进入主窗口后，按 **Ctrl + E** 暂停记录。
3. 按 **Ctrl + L** 打开筛选窗口，点 **Reset** 清除旧规则。
4. 在窗口上方，从左到右按下表填写。**每填好一行，点一次 Add**：

   | 第一栏 | 第二栏 | 第三栏输入 | 最后一栏 |
   |---|---|---|---|
   | Process Name | is | VividPlayer.App.exe | Include |
   | Process Name | is | DeploymentAgent.exe | Include |

   确认下方列表里有这两条规则，然后点 **Apply → OK**。这样能同时保留播放器和部署程序的记录。

5. 打开菜单 **Filter**，**勾选 Drop Filtered Events**，让工具只保留这两个进程的事件。
6. 按 **Ctrl + X** 清空已有记录，再按 **Ctrl + E** 开始。马上从开始菜单启动 Vivid Player。
7. 等 **3 秒**，回到 Procmon，再按 **Ctrl + E** 停止。
8. 点 **File → Save**，选择：

   - **Events displayed using current filter**（当前筛选显示的事件）
   - **Native Process Monitor Format（PML）**

   然后保存文件。
9. 把保存的 **.PML 文件**发到 [demoapp_dev@hotmail.com](mailto:demoapp_dev@hotmail.com)，注明「点击启动没反应」，以及你的 Windows 版本。

Windows 版本可以按 **Win + R**，输入 `winver` 查看。记录可能含用户名和文件路径，请通过邮箱发送，不要公开上传。

