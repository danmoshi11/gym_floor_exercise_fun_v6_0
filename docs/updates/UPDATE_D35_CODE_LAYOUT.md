# D35 · 核心代码分组与保守去重

日期：2026-12-07（北京时间）。基线：v5仓库main提交`02082c5ade16d6eb127b2ec43654b0223bd7b185`，已包含D34。

## 已完成

- 实际迁移91个文件路径，根目录文件从96个降至10个；业务脚本按app/editor/scoring/music/motion/ui/services/data分组，样式集中到styles。
- 增加根README、功能目录说明和docs/FILE_MAP.md逐文件导航。当前状态文档放docs/current，旧更新及计划放docs/history。
- 停用的5份旧控制器/裁判代码移入archive/legacy-code，未重新加载它们。
- 删除较早的一份toggleShowcasePanel、较早的initShowcaseControlPanel定义；删除app.js中已由media_upload接管的两份旧上传定义；删除旧ThreeEngine进入方法中无条件return之后的不可达语句。旧兼容对象及仍有调用的其他方法保留。
- 同步主页面、管理页、示例、CommonJS依赖、构建脚本、测试和自动演示的路径；保留原有script与CSS顺序。脚本仍采用原来的经典script方式，不改ES模块，不增加构建依赖。
- 修正两项原基线已有的测试预期：CSV允许LF/CRLF；里约旧格式示例按兼容契约验证，缺动画测试使用真正不存在的动作。没有重写用户示例来迎合测试。
- 提供只读预检、冲突拦截、项目外备份和失败回滚的增量安装器，自动删掉清单中的旧路径，不要求手动逐个搬91份文件。

## 保留的行为与数据

工作区、成套ID、动作实例ID、历史/冻结分数、旧工程兼容和锁策略没有重构。RoutineState.apply的窗口关闭包装链、列表渲染的执裁兼容分支仍在。音乐和播放的时钟机制未改。

483份媒体、版本化JSON及非HTML示例文件与基线逐项SHA一致；秦心怡主工程、内嵌动作、音乐、48条路线、53个事件及来源标记保留。当前姿态仍为示意还原，不新增专业审核承诺，不将装饰舞句计入D/E。

config.js、data.js继续留根目录，兼容后台读写；server.py、admin.html入口保留。音乐、视频、图片等素材目录不动。本次不移出musictemp、不压缩媒体。

## 验证

- 22个Node逻辑测试文件全部通过，涵盖评分、工作区隔离、版本/工程文件、动作与编排、衔接和本次目录契约。
- 秦心怡1926个姿态采样与冻结D32摘要一致；71项JSON身份/版本及132项技巧ID示意映射、64项基础过渡的现有测试通过。不代表所有技巧变体已专业审定。
- 主入口68个本地脚本及样式顺序保持一致；5个正式HTML入口共107次脚本/样式/页面HTTP请求均返回200。
- 67份迁移JS的非字符串token不变（app.js和music_flow_controller.js有上述删减，另行回归）。路径字符串修改有对应迁移表。
- 13项增量安装器回归通过：预检、完整搬迁、外部备份、重复应用、两种CRLF情况、原文件/目标冲突、载荷损坏、路径穿越、目录冲突、符号链接和写入失败回滚。详见installer-results.json。

**真实浏览器回归未完成。** 本地浏览器运行文件缺失，官方运行时下载返回403；云浏览器无法访问工作区服务。没有绕过限制或伪称完成视频/界面验收。demo中的真实浏览器自动化已改为新目录，用户可在本地浏览器运行。

## 应用到你的本地仓库

工作区的work/current已经整理好；你电脑上的仓库不会随之自动改变。请下载D35增量包，解压到项目外的临时目录。进入解压目录后先预检：

```powershell
py apply_layout_update.py --target "D:\你的项目\gym_floor_exercise_fun_choreo_v_5_0"
```

确认preflight-passed，再执行：

```powershell
py apply_layout_update.py --target "D:\你的项目\gym_floor_exercise_fun_choreo_v_5_0" --apply
```

没有py时换成python。安装器会先核对全部载荷、新旧路径和基线；有本地改动或冲突则全部停止，不强制覆盖。应用时先将旧文件保存到项目旁的`项目名_backup_D35_时间`，再写入新文件，确认替代文件存在后才移除旧路径。重复应用不会重复搬迁或创建多余备份。它不修改Git记录、线上数据和清单外的用户文件。

不要只把src目录拖进去，也不要直接先删除所有根JS；index.html、测试/构建路径必须配套更新。不要对D35再运行旧的D34 apply_update.py。

## 哪些适合手动做

本次所有有依赖的移动已处理，你不必手改源码路径。以后想调整说明文字、目录README或给历史资料改名字，可以手动进行；若移动当前文档，顺手改根README中的链接即可。

若你更喜欢手动应用本包：复制新增/修改文件后，逐项按docs/FILE_MAP.md移除旧路径。由于路径多，仍推荐安装器。媒体的取舍由你决定，不建议现在顺手删除；音乐库路径缺陷、深层状态合并等不属于本批改动。

应用后先用HTTP服务打开入口；可在demo目录安装依赖，然后从项目根目录运行：

```powershell
node demo/editor-audit.cjs --headless --fast --executable "C:\Program Files\Google\Chrome\Application\chrome.exe"
node demo/json-assets-flow.cjs --headless --executable "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Chrome位置按实际安装调整。上述为自动化验证命令，本次没有声称已经在真实浏览器跑过。GitHub Desktop中核对Changes后由你自行Commit/Push，本次未替你推送。

## 下一批再处理

可以在独立回归批次中收敛保存/工作区控制器、列表渲染入口和窗口生命周期钩子；本次不把这类结构重构混入目录搬迁。目录变清楚不代表所有旧Bug已消失。
