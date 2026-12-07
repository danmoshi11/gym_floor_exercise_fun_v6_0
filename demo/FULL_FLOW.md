# 自由操全流程自动演示

此脚本在独立浏览器上下文中使用演示样例，默认显示浏览器并录制视频。每章带有操作说明和断言，未选择、跳过与失败会分别记录。

## Windows 启动

将本次文件按原目录覆盖到已经应用 A/B、C 更新的项目中。安装 Node.js 20 或更高版本后，双击 `demo/run-full-demo.cmd`。第一次会安装演示依赖和浏览器，之后可以重复运行。

也可以在项目目录执行：

```sh
cd demo
npm install
npx playwright install chromium
node full-flow.cjs
```

只验证指定部分或加快演示：

```sh
node full-flow.cjs --fast
node full-flow.cjs --headless --fast
node full-flow.cjs --only motion-setup,motion-audio,motion-chain,motion-missing,motion-roundtrip,motion-history,motion-save-failure,motion-reorder,json-import
```

`--pause 1500` 设置每次说明的停留时间；`--channel msedge` 可使用本机 Edge；`--executable /absolute/path/to/browser` 可指定可执行文件。默认项目目录为 demo 的上一级，也支持 `--project 项目目录`。

## 输出

每次生成一个独立的 `demo/demo-results/<时间>/` 目录：

- `index.html`：本次视频与各流程结果。
- `report.json`：流程状态、运行错误、测试范围与模拟请求记录。
- `video/*.webm`：真实浏览器录制。
- `trace.zip`：本地排错轨迹。
- 成套 JSON、成绩明细图片等实际下载的文件。

录像记录画面，不录制系统音频。音乐同步通过音频 currentTime 和画面时间的断言验证。

失败会使进程返回非零退出码。跳过与未选择的章节不会算作通过。演示暂停、跳过和结束在操作检查点生效；正在执行的短动画或等待会先结束。

## 覆盖范围

1. 动作字典、筛选与详情。
2. 成套、选手与场地设置。
3. 真实鼠标画线、添加动作与连接。
4. 出界设置与 ND。
5. 快速评分及重复打开成绩单。
6. 动画播放与自动 E 分。
7. 只看 D 分。
8. 自定义 E 分。
9. 人工执裁、拖拽判罚、撤销判罚、艺术分。
10. 取消执裁并恢复。
11. 成绩历史、详情与恢复。
12. 本地分享编码与解析。
13. 本地音乐导入、播放、暂停与音量。
14. 路线时间、动作时间和位置微调。
15. 音频时钟与 2D/3D 切换。
16. 踺子、后手翻、后团的连续样片。
17. 缺少动画、时间重叠提示。
18. 编排保存与页面刷新恢复。
19. 编排撤销重做与 JSON 下载。
20. 存储失败后保留原存档并重试。
21. 路线重排和重复刷新不覆盖 ID 绑定。
22. 模拟排行榜界面。
23. 多工作区切换。
24. 修改动作后原成绩失效。
25. 成绩明细图片真实下载。
26. 兑换、上传入口与缓存统计。
27. JSON 从网页文件入口导入并核对完整往返。

连续演示使用数个明确标注的预置成套，并非每一章都从零手工建立；创建、画线、选择动作、判罚、文件选择等环节执行真实浏览器交互。分享编码和部分测试数据准备直接调用页面接口，章节说明中注明。

排行榜使用模拟只读数据。真实写入请求被拦截，不验证实际上传、扣币、兑换、认证、数据库权限、真实评论与云端发布；管理员、手机触摸、打印机和全部异常组合不在本轮覆盖范围。

## 演示资源

`assets/` 是固定版本的演示缓存：原网页使用的 JavaScript 库、预编译 Tailwind CSS、占位视频及上游授权文本。脚本仅在演示上下文中替换网络响应，生产页面继续使用原有资源入口。图片统一显示 DEMO 占位图，因此视频和导出图中的图片不代表真实动作卡素材已经验收。

缓存包括 html2canvas 1.4.1、WaveSurfer 7.12.5、Three.js 0.128.0、GSAP 3.12.2、Supabase JS 2.49.8；Tailwind CSS 根据本次项目源码用 3.4.17 编译。上游授权随文件保留。3D 新样片由项目代码生成，没有打包第三方人物模型。

脚本使用 Playwright 1.58.2。正式安装、录制和隔离机制说明见 [Playwright 官方文档](https://playwright.dev/docs/videos) 与 [Browser contexts](https://playwright.dev/docs/browser-contexts)。
