# 获取体验增强包时，支付窗口闪退怎么办？

[← 返回帮助首页](../README.md)

**先完全退出 Vivid Player，再从开始菜单直接打开。** 不要选「以管理员身份运行」。

进入 **设置 → 增强功能**，点「可选体验增强包」旁的 **获取**。如果支付窗口还是一闪就关，或提示「Vivid Player 正以管理员身份运行」，可以恢复用户账户控制，或[用标准用户购买](#用标准用户购买)。

> 如果已经扣款，先查看[微软商店订单](https://account.microsoft.com/billing/orders)，不要重复付款。

## 恢复用户账户控制（推荐）

关闭 Windows 的用户账户控制（UAC）后，播放器可能会自动以管理员身份运行。

1. 按 **Win** 键，搜索 `UAC`，打开 **更改用户账户控制设置**。
2. 如果滑块低于[默认档](https://support.microsoft.com/zh-cn/windows/security/user-account-control-settings)（从上往下第二档），把它调回默认档，点 **确定**。
3. 修改后**重启电脑**，再打开 Vivid Player，点 **获取**。

<details class="custom-block details">
<summary>重启后仍提示以管理员身份运行？</summary>

有些优化工具会通过注册表关闭 UAC，单看滑块无法判断。单位管理的电脑请联系管理员处理。

1. 按 **Win + R**，输入 `regedit`，回车。
2. 把下面的路径粘贴到注册表编辑器的地址栏，按回车。

   ```text
   HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System
   ```

3. 查看右侧的 [`EnableLUA`](https://learn.microsoft.com/zh-cn/windows/security/application-security/application-control/user-account-control/settings-and-configuration?tabs=reg)。**只有值为 `0` 时才继续。** 如果值为 `1` 或找不到这一项，请关闭注册表编辑器。
4. 选中左侧的 `System`，点 **文件 → 导出** 保存备份。
5. 双击 `EnableLUA`，把数值从 `0` 改为 `1`，点 **确定**，重启电脑后再试。

</details>

## 用标准用户购买

不想改 UAC 设置，可以换一个 Windows 标准用户付款。增强包绑定在微软账户上，**切换用户前后，商店里要登录同一个微软账户**。

<details class="custom-block details">
<summary>电脑上没有标准用户，怎么新建？</summary>

1. 打开 Windows **设置 → 账户**。
   - Windows 11 选 **其他用户 → 添加账户**。
   - Windows 10 选 **家庭和其他用户 → 将其他人添加到这台电脑**。
2. 选 **我没有此人的登录信息 → 添加没有 Microsoft 账户的用户**。
3. 按提示创建本地账户，类型保留为 **标准用户**。

</details>

1. 点开始菜单里的头像，切换到 **标准用户**。
2. 打开 **Microsoft Store**，登录你平时用来购买应用的微软账户。
3. 安装并打开 [Vivid Player](https://apps.microsoft.com/detail/9PF8WT09D2NT)，在 **设置 → 增强功能** 里点 **获取**，完成付款。
4. 切回原来的 Windows 用户，确认商店登录的是付款时的微软账户。
5. 重新打开播放器，在 **设置 → 增强功能** 里看到 **体验增强包 · 已授权** 就可以了。

---

如果支付窗口仍然闪退，或付款后没有显示授权，请把 Windows 和 Vivid Player 的版本、遇到的提示发到 [demoapp_dev@hotmail.com](mailto:demoapp_dev@hotmail.com)。

[查看 B 站原文](https://www.bilibili.com/opus/1233832873083011073)
