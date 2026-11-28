<p align="right"><a href="README.md">English</a> · <strong>简体中文</strong></p>

<h1 align="center">Project Apex Drive 离&#8288;线&#8288;版</h1>

<p align="center">适用于 Apple 芯片 Mac 的独立 3D 驾驶模拟游戏，提供两款车、两条山地赛道和离线单人驾驶。</p>

<p align="center"><strong><a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/download/v0.2.1/Project-Apex-Drive-Offline-v0.2.1-macOS-arm64.zip">下载 macOS 游戏 →</a></strong> · <a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/tag/v0.2.1">v0.2.1</a> · <a href="https://github.com/tigerzhang20252025-blip/project-apex-drive-online/blob/main/README.zh-CN.md">在线版</a></p>

![白色日产 GT-R R35 拉力版行驶在 Pineglass Run 2.0 的山谷赛道上](docs/readme/offline-hero.webp)

## 下载并开始驾驶

1. 点击上方链接下载**可直接游玩的 ZIP**，然后解压。压缩包包含本地运行环境、车辆模型和赛道，离线游玩无需安装开发工具。
2. 双击 **Launch Apex Drive.command**。驾驶时保持「终端」窗口打开。如果游戏在其他浏览器中打开，可以在 Chrome 中访问 `http://127.0.0.1:4194/`。
3. 在车库选好车辆和赛道，点击 **Drive**，再点击 **Start engine** 或按 **I** 启动。结束后，在「终端」中按 **Ctrl+C** 关闭启动程序。

**运行要求。** 搭载 Apple 芯片的 Mac，macOS 13.5 或更新版本，解压后约需 200 MB 空间，并需键盘和支持 WebGL 2、Web Audio 的浏览器。离线版仅支持单人游玩。可用 [SHA-256 校验文件](https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/download/v0.2.1/Project-Apex-Drive-Offline-v0.2.1-macOS-arm64.zip.sha256) 验证压缩包。如果未签名的启动程序首次运行时被拦截，请参阅 [macOS 首次打开说明](https://support.apple.com/en-us/102445)。

## 车辆

<p>
  <a href="docs/readme/f40.webp"><img src="docs/readme/f40.webp" width="49%" alt="高山沥青赛道上的红色法拉利 F40"></a>
  <a href="docs/readme/r35.webp"><img src="docs/readme/r35.webp" width="49%" alt="Pineglass 碎石路上的白色日产 GT-R R35 拉力版"></a>
</p>

- **法拉利 F40** · 后轮驱动、五速 H 型挡位、机械点火钥匙和跳灯。
- **日产 GT-R R35 拉力版** · 游戏中的虚构拉力改装，配备四轮驱动、六速变速箱、换挡拨片和需要踩刹车才能启动的座舱按钮。

两款车均支持自动挡和手动挡，配有可用的座舱仪表、后视镜和合成引擎音效，并提供座舱、第三人称跟车、引擎盖和环绕视角。

## 赛道

<p>
  <a href="docs/readme/alpine.webp"><img src="docs/readme/alpine.webp" width="49%" alt="蜿蜒穿过群山的高山试车场沥青赛道"></a>
  <a href="docs/readme/pineglass.webp"><img src="docs/readme/pineglass.webp" width="49%" alt="Pineglass Run 2.0 横跨玻璃峡谷的高架桥"></a>
</p>

- **Alpine Proving Ground（高山试车场）** · 全长 5.014 公里的沥青环形赛道，包含高速爬坡与连续弯道，支持圈速和分段计时。
- **Pineglass Run 2.0** · 全长 6.554 公里的点到点碎石赛段，从森林出发，经采石场和玻璃峡谷高架桥进入山谷。支持全程与分段计时、扬尘效果和安全点救援。 [Pineglass 赛道指南](docs/PINEGLASS_RUN.md)

设置和个人成绩都保存在本地浏览器。

## 操作键位

| 操作 | 按键 |
| --- | --- |
| 加速、刹车、转向 | **W / S / A / D** 或方向键 |
| 启动或关闭引擎 | **I** 或 HUD 按钮 |
| 停车后切换自动挡和手动挡 | **T** 或 F40 座舱内的 **AUTO/MAN** 开关 |
| 降挡、升挡、手刹 | **Q / E / 空格** |
| 切换视角、环顾座舱 | **C** · 在座舱视角按住鼠标右键拖动 |
| 重置车辆、Pineglass 救援、暂停 | **R / 退格键 / Esc** |

在 GT-R 座舱里，按 **G** 看向中控台，按住 **S** 或 **↓**，再点击 **ENGINE START/STOP** 启动。完整键位见 **Help → Controls**，可在 **Settings → Keyboard bindings** 中自定义。

## 版本与致谢

**v0.2.1** 加入了 F40 座舱挡位模式开关和 GT-R 座舱踩刹车启动，并修复了 Pineglass 山脊附近的远山闪烁。 [发布说明](https://github.com/tigerzhang20252025-blip/project-apex-drive-offline/releases/tag/v0.2.1) · [更新日志](CHANGELOG.md) · [开发指南](docs/DEVELOPMENT.md)

本项目基于 **jinyuze2028-source 和原项目贡献者**创作的 Project Apex Drive。游戏源代码采用 MIT 许可，车辆模型基于 Black Snow 的作品按 CC BY 4.0 许可改编。 [原项目](https://github.com/jinyuze2028-source/project-apex-drive) · [MIT 许可证](LICENSE) · [素材署名](THIRD_PARTY_NOTICES.md)
